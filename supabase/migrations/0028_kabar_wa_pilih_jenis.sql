-- 0028: Kabar WA ke pembeli hanya untuk jenis yang dipilih admin.
-- Bawaan (atas permintaan pemilik): hanya saat paket sudah aktif.
-- Kabar ke WA admin saat bukti bayar masuk tidak berubah.
-- Butuh 0027. Aman dijalankan ulang.

alter table public.wa_settings
  add column if not exists buyer_kinds text[] not null default '{aktif}';

-- Terapkan pilihan pemilik sekarang: pembeli hanya dikabari saat paket aktif.
update public.wa_settings set buyer_kinds = '{aktif}', updated_at = now() where id = 1;

-- Pesan pembeli yang masih menunggu dan bukan "paket aktif" tidak dikirim lagi.
update public.wa_outbox set status = 'kedaluwarsa', updated_at = now()
 where status = 'menunggu' and kind not in ('aktif', 'admin_bukti_masuk');

create or replace function public.roaming_orders_wa()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  s        public.wa_settings;
  link     text;
  paket    text;
  local_no text;
  salam    text;
  tutup    constant text := E'\n\n— Haramain Life';
  msg      text;
  kind     text;
begin
  select * into s from public.wa_settings where id = 1;
  if not found or not s.enabled then
    return new;
  end if;

  link     := s.base_url || '/roaming/pesanan/' || new.id;
  paket    := new.operator || ' ' || new.quota || ' · ' || new.days || ' hari';
  local_no := '0' || substr(new.phone, 3);
  salam    := 'Assalamu''alaikum ' || new.customer_name || ',' || E'\n\n';

  if tg_op = 'INSERT' then
    kind := 'dibuat';
    msg := salam || 'Pesanan roaming Anda di Haramain Life sudah kami terima.' || E'\n\n'
        || 'Kode: ' || new.code || E'\n'
        || 'Paket: ' || paket || E'\n'
        || 'Nomor: ' || local_no || E'\n'
        || 'Tanggal aktif: ' || public.wa_tanggal(new.active_date) || E'\n'
        || 'Total bayar: ' || public.wa_rupiah(new.amount) || E'\n\n'
        || 'Mohon bayar tepat sesuai nominal lewat QRIS, lalu unggah bukti bayar dalam 24 jam di:' || E'\n' || link
        || tutup;
  elsif new.status is distinct from old.status then
    if new.status = 'menunggu_verifikasi' then
      kind := 'bukti_diterima';
      msg := salam || 'Bukti bayar pesanan ' || new.code || ' (' || paket || ') sudah kami terima dan sedang diperiksa admin. '
          || 'Kami kabari lagi begitu pembayaran dikonfirmasi.' || tutup;
    elsif new.status = 'diproses' then
      kind := 'bayar_diterima';
      msg := salam || 'Alhamdulillah, pembayaran pesanan ' || new.code || ' (' || paket || ') sudah kami terima. '
          || 'Paket disiapkan untuk aktif pada ' || public.wa_tanggal(new.active_date) || '.' || E'\n\n'
          || 'Status pesanan: ' || link || tutup;
    elsif new.status = 'aktif' then
      kind := 'aktif';
      msg := salam || 'Paket roaming ' || paket || ' untuk nomor ' || local_no || ' sudah aktif (pesanan ' || new.code || ').' || E'\n\n'
          || 'Setibanya di Arab Saudi, matikan Mode Pesawat lalu nyalakan Data Seluler dan Roaming Data. Panduan bergambar:' || E'\n' || link
          || tutup;
    elsif new.status = 'menunggu_bayar' and old.status = 'menunggu_verifikasi' then
      kind := 'bukti_ditolak';
      msg := salam || 'Mohon maaf, bukti bayar pesanan ' || new.code || ' belum bisa kami terima'
          || coalesce(': ' || nullif(btrim(new.admin_note), ''), '') || '.' || E'\n\n'
          || 'Silakan unggah ulang bukti bayar di:' || E'\n' || link || tutup;
    elsif new.status = 'dibatalkan' and auth.uid() is distinct from new.user_id then
      -- Pembatalan oleh pembeli sendiri tidak dikabari.
      kind := 'dibatalkan';
      msg := salam || 'Pesanan roaming ' || new.code || ' (' || paket || ') dibatalkan.'
          || coalesce(E'\n\n' || nullif(btrim(new.admin_note), ''), '') || tutup;
    end if;
  end if;

  -- Hanya jenis kabar yang dipilih admin (bawaan: paket aktif saja).
  if msg is not null and not (kind = any (coalesce(s.buyer_kinds, '{}'::text[]))) then
    msg := null;
  end if;
  if msg is not null then
    insert into public.wa_outbox (order_id, kind, target, message)
    values (new.id, kind, new.phone, msg);
  end if;

  -- Kabar ke WA admin saat bukti bayar masuk dari pembeli (bukan saat admin sendiri yang mengunggah).
  if tg_op = 'UPDATE' and new.status = 'menunggu_verifikasi' and new.status is distinct from old.status
     and s.admin_phone is not null
     and new.proof_by_admin_at is not distinct from old.proof_by_admin_at then
    insert into public.wa_outbox (order_id, kind, target, message)
    values (new.id, 'admin_bukti_masuk', s.admin_phone,
            'Bukti bayar roaming masuk' || E'\n\n'
            || new.code || ' · ' || new.customer_name || E'\n'
            || paket || ' · ' || public.wa_rupiah(new.amount) || E'\n\n'
            || 'Periksa di Dasbor Admin: ' || s.base_url || '/admin');
  end if;

  if msg is not null or (tg_op = 'UPDATE' and new.status = 'menunggu_verifikasi') then
    perform public.wa_ping();
  end if;
  return new;
exception when others then
  -- Kabar WA tidak boleh menggagalkan pesanan.
  raise warning 'kabar WA gagal disusun: %', sqlerrm;
  return new;
end;
$$;
revoke all on function public.roaming_orders_wa() from public, anon, authenticated;

-- Pengaturan untuk Dasbor Admin, kini dengan jenis kabar pembeli.
drop function if exists public.admin_wa_settings();
drop function if exists public.admin_set_wa_settings(boolean, text);
drop function if exists public.admin_set_wa_settings(boolean, text, text[]);

create or replace function public.admin_wa_settings()
returns table (enabled boolean, admin_phone text, base_url text, buyer_kinds text[])
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  return query select s.enabled, s.admin_phone, s.base_url, s.buyer_kinds from public.wa_settings s where s.id = 1;
end;
$$;

create or replace function public.admin_set_wa_settings(p_enabled boolean, p_admin_phone text, p_buyer_kinds text[] default null)
returns table (enabled boolean, admin_phone text, base_url text, buyer_kinds text[])
language plpgsql
security definer
set search_path = ''
as $$
declare
  ph text;
  kinds text[];
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  ph := nullif(regexp_replace(coalesce(p_admin_phone, ''), '[^0-9]', '', 'g'), '');
  if ph like '0%' then ph := '62' || substr(ph, 2); end if;
  if ph is not null and ph !~ '^628[1-9][0-9]{7,11}$' then
    raise exception 'Nomor WA admin tidak valid. Contoh: 0812xxxxxxx.' using errcode = 'P0001';
  end if;
  if p_buyer_kinds is not null then
    select coalesce(array_agg(distinct k order by k), '{}') into kinds
      from unnest(p_buyer_kinds) k
     where k in ('dibuat', 'bukti_diterima', 'bukti_ditolak', 'bayar_diterima', 'aktif', 'dibatalkan');
  end if;
  update public.wa_settings s set
    enabled     = coalesce(p_enabled, s.enabled),
    admin_phone = ph,
    buyer_kinds = coalesce(kinds, s.buyer_kinds),
    updated_at  = now()
   where s.id = 1;
  return query select s.enabled, s.admin_phone, s.base_url, s.buyer_kinds from public.wa_settings s where s.id = 1;
end;
$$;
revoke all on function public.admin_wa_settings() from public, anon;
revoke all on function public.admin_set_wa_settings(boolean, text, text[]) from public, anon;
grant execute on function public.admin_wa_settings() to authenticated;
grant execute on function public.admin_set_wa_settings(boolean, text, text[]) to authenticated;

notify pgrst, 'reload schema';
