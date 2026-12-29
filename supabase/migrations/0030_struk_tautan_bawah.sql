-- 0030: Tautan struk roaming di WA "paket aktif" dipindah ke paling bawah dengan redaksi
--       "Bukti transaksi tersedia di …", dan alamatnya kini /api/struk/{token}.png
--       (aman dari aplikasi web yang terpasang/PWA, yang sebelumnya membuka "Halaman tidak ditemukan").
-- Butuh 0029. Aman dijalankan ulang. Bagian lain trigger sama persis dengan 0029.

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
  struk    text;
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
      struk := s.base_url || '/api/struk/' || new.receipt_token || '.png';
      msg := salam || 'Alhamdulillah, paket roaming Anda sudah *aktif*. Berikut struk pembeliannya:' || E'\n\n'
          || '*STRUK PEMBELIAN · HARAMAIN LIFE*' || E'\n'
          || 'No. pesanan: ' || new.code || E'\n'
          || 'Paket: ' || paket || E'\n'
          || 'Nomor HP: ' || local_no || E'\n'
          || 'Mulai aktif: ' || public.wa_tanggal(new.active_date) || E'\n'
          || 'Metode bayar: ' || case when new.bank = 'qris' then 'QRIS (Haramain Celluler)' else 'Transfer ' || upper(new.bank) end || E'\n'
          || 'Total dibayar: *' || public.wa_rupiah(new.amount) || '*' || E'\n'
          || 'Status: LUNAS · AKTIF' || E'\n\n'
          || 'Setibanya di Arab Saudi, matikan Mode Pesawat lalu nyalakan Data Seluler dan Roaming Data. Panduan bergambar:' || E'\n' || link || E'\n\n'
          || 'Bukti transaksi tersedia di ' || struk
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
    insert into public.wa_outbox (order_id, kind, target, message, file_url)
    values (new.id, kind, new.phone, msg, case when kind = 'aktif' then struk end);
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

-- Kabar yang masih mengantre memakai alamat baru.
update public.wa_outbox
   set file_url = replace(file_url, '/struk/', '/api/struk/'), updated_at = now()
 where status = 'menunggu' and file_url like '%/struk/%' and file_url not like '%/api/struk/%';

notify pgrst, 'reload schema';
