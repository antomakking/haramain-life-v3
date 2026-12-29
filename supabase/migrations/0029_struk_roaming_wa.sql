-- 0029: Struk pembelian paket roaming, ikut terkirim ke WA pembeli bersama kabar "paket aktif".
--
-- Cara kerja:
--   1. Tiap pesanan punya receipt_token acak (32 huruf heksa). Gambar struk ada di
--      {base_url}/struk/{receipt_token}.png, digambar oleh /api/struk-roaming (Vercel),
--      hanya untuk pesanan berstatus aktif. Token tidak bisa ditebak dan tidak dipakai di tempat lain.
--   2. Saat pesanan menjadi aktif, kabar WA ke pembeli kini berisi rincian struk dalam teks
--      dan tautan gambar struk. Antrean (wa_outbox.file_url) juga menyimpan alamat gambar itu,
--      sehingga /api/wa-outbox melampirkannya lewat Fonnte (paket Fonnte yang mendukung lampiran).
--      Bila Fonnte menolak lampiran, pesan teks tetap terkirim tanpa gambar.
--   3. Pembeli dan admin bisa membuka struk dari halaman pesanan / Dasbor Admin.
--
-- Butuh 0027 dan 0028. Aman dijalankan ulang.

-- ---------------------------------------------------------------------
-- 1. Token struk per pesanan
-- ---------------------------------------------------------------------
alter table public.roaming_orders
  add column if not exists receipt_token text not null default replace(gen_random_uuid()::text, '-', '');
create unique index if not exists roaming_orders_receipt_token_idx on public.roaming_orders (receipt_token);

-- ---------------------------------------------------------------------
-- 2. Lampiran di antrean WA
-- ---------------------------------------------------------------------
alter table public.wa_outbox add column if not exists file_url text;

-- ---------------------------------------------------------------------
-- 3. Data struk untuk /api/struk-roaming (kunci rahasia Supabase = service_role)
--    Hanya pesanan aktif, hanya kolom yang tampil di struk.
-- ---------------------------------------------------------------------
create or replace function public.roaming_receipt(p_token text)
returns table (
  code text, customer_name text, phone text, operator text, quota text, days int,
  price int, unique_code int, amount int, bank text, active_date date,
  created_at timestamptz, paid_at timestamptz, activated_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.code, o.customer_name, o.phone, o.operator, o.quota, o.days,
         o.price, o.unique_code, o.amount, o.bank, o.active_date,
         o.created_at, o.paid_at, o.activated_at
    from public.roaming_orders o
   where p_token ~ '^[0-9a-f]{32}$'
     and o.receipt_token = p_token
     and o.status = 'aktif'
   limit 1
$$;
revoke all on function public.roaming_receipt(text) from public, anon, authenticated;
grant execute on function public.roaming_receipt(text) to service_role;

-- ---------------------------------------------------------------------
-- 4. Trigger kabar WA: pesan "paket aktif" kini memuat struk
--    (bagian lain sama persis dengan 0028)
-- ---------------------------------------------------------------------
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
      struk := s.base_url || '/struk/' || new.receipt_token || '.png';
      msg := salam || 'Alhamdulillah, paket roaming Anda sudah *aktif*. Berikut struk pembeliannya:' || E'\n\n'
          || '*STRUK PEMBELIAN · HARAMAIN LIFE*' || E'\n'
          || 'No. pesanan: ' || new.code || E'\n'
          || 'Paket: ' || paket || E'\n'
          || 'Nomor HP: ' || local_no || E'\n'
          || 'Mulai aktif: ' || public.wa_tanggal(new.active_date) || E'\n'
          || 'Metode bayar: ' || case when new.bank = 'qris' then 'QRIS (Haramain Celluler)' else 'Transfer ' || upper(new.bank) end || E'\n'
          || 'Total dibayar: *' || public.wa_rupiah(new.amount) || '*' || E'\n'
          || 'Status: LUNAS · AKTIF' || E'\n\n'
          || 'Gambar struk: ' || struk || E'\n\n'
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

-- ---------------------------------------------------------------------
-- 5. Klaim antrean kini ikut mengembalikan alamat lampiran
-- ---------------------------------------------------------------------
drop function if exists public.wa_outbox_claim(int);
create function public.wa_outbox_claim(p_limit int default 10)
returns table (id bigint, target text, message text, file_url text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Pesan lama tidak dikirim lagi (mis. token baru diisi setelah berjam-jam).
  update public.wa_outbox o set status = 'kedaluwarsa', updated_at = now()
   where o.status = 'menunggu' and o.created_at < now() - interval '6 hours';
  -- Kiriman yang macet (fungsi terputus) dicoba lagi.
  update public.wa_outbox o set status = 'menunggu', updated_at = now()
   where o.status = 'mengirim' and o.updated_at < now() - interval '5 minutes';

  return query
  update public.wa_outbox o
     set status = 'mengirim', attempts = o.attempts + 1, updated_at = now()
   where o.id in (
     select x.id from public.wa_outbox x
      where x.status = 'menunggu'
      order by x.created_at
      limit greatest(1, least(coalesce(p_limit, 10), 30))
      for update skip locked
   )
  returning o.id, o.target, o.message, o.file_url;
end;
$$;
revoke all on function public.wa_outbox_claim(int) from public, anon, authenticated;
grant execute on function public.wa_outbox_claim(int) to service_role;

notify pgrst, 'reload schema';
