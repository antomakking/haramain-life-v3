-- 0027: Kabar WhatsApp otomatis untuk pesanan roaming (lewat Fonnte).
--
-- Cara kerja:
--   1. Setiap pesanan roaming dibuat atau statusnya berubah, trigger menulis pesan ke
--      antrean public.wa_outbox (teks dibuat di sini, dikirim hanya ke nomor di pesanan).
--   2. Antrean dikirim oleh /api/wa-outbox (Vercel) memakai token Fonnte yang disimpan
--      sebagai env FONNTE_TOKEN di Vercel, BUKAN di database atau repo.
--   3. /api/wa-outbox dipanggil segera lewat pg_net, dan tiap menit lewat pg_cron bila
--      masih ada pesan menunggu. Tanpa token, pesan menunggu dan kedaluwarsa setelah 6 jam
--      (tidak menumpuk lalu terkirim sekaligus saat token baru diisi).
--
-- Aman dijalankan ulang.

-- ---------------------------------------------------------------------
-- 1. Pengaturan (satu baris) dan antrean
-- ---------------------------------------------------------------------
create table if not exists public.wa_settings (
  id          int primary key default 1 check (id = 1),
  enabled     boolean not null default true,
  admin_phone text check (admin_phone is null or admin_phone ~ '^628[1-9][0-9]{7,11}$'),
  base_url    text not null default 'https://haramainlife.com',
  updated_at  timestamptz not null default now()
);
insert into public.wa_settings (id) values (1) on conflict (id) do nothing;
alter table public.wa_settings enable row level security;

create table if not exists public.wa_outbox (
  id         bigserial primary key,
  order_id   uuid references public.roaming_orders(id) on delete set null,
  kind       text not null,
  target     text not null check (target ~ '^628[1-9][0-9]{7,11}$'),
  message    text not null,
  status     text not null default 'menunggu'
             check (status in ('menunggu', 'mengirim', 'terkirim', 'gagal', 'kedaluwarsa')),
  attempts   int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at    timestamptz
);
create index if not exists wa_outbox_status_idx on public.wa_outbox (status, created_at);
alter table public.wa_outbox enable row level security;
-- Tanpa policy: hanya bisa disentuh lewat fungsi di bawah.

-- ---------------------------------------------------------------------
-- 2. Pembantu format
-- ---------------------------------------------------------------------
create or replace function public.wa_rupiah(n bigint)
returns text language sql immutable set search_path = '' as $$
  select 'Rp ' || replace(to_char(coalesce(n, 0), 'FM999,999,999,999'), ',', '.')
$$;

create or replace function public.wa_tanggal(d date)
returns text language sql immutable set search_path = '' as $$
  select extract(day from d)::int || ' '
      || (array['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus',
                'September','Oktober','November','Desember'])[extract(month from d)::int]
      || ' ' || extract(year from d)::int
$$;

-- Panggil /api/wa-outbox bila ada pesan menunggu (lewat pg_net; diam bila pg_net tidak ada).
create or replace function public.wa_ping()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  url text;
begin
  if not exists (select 1 from public.wa_outbox where status = 'menunggu') then
    return;
  end if;
  select base_url || '/api/wa-outbox' into url from public.wa_settings where id = 1;
  begin
    execute 'select net.http_post(url := $1, body := ''{}''::jsonb, headers := ''{"Content-Type":"application/json"}''::jsonb, timeout_milliseconds := 30000)'
      using url;
  exception when others then
    null; -- pg_net belum aktif: pg_cron atau panggilan berikutnya yang mengirim
  end;
end;
$$;
revoke all on function public.wa_ping() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Trigger: susun pesan saat pesanan dibuat / status berubah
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

drop trigger if exists roaming_orders_wa on public.roaming_orders;
create trigger roaming_orders_wa
  after insert or update of status on public.roaming_orders
  for each row execute function public.roaming_orders_wa();

-- ---------------------------------------------------------------------
-- 4. Dipakai /api/wa-outbox (kunci rahasia Supabase = peran service_role)
-- ---------------------------------------------------------------------
create or replace function public.wa_outbox_claim(p_limit int default 10)
returns table (id bigint, target text, message text)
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
  returning o.id, o.target, o.message;
end;
$$;

create or replace function public.wa_outbox_done(p_id bigint, p_ok boolean, p_error text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.wa_outbox o set
    status     = case when p_ok then 'terkirim' when o.attempts >= 3 then 'gagal' else 'menunggu' end,
    sent_at    = case when p_ok then now() else o.sent_at end,
    last_error = case when p_ok then null else left(coalesce(p_error, 'gagal'), 300) end,
    updated_at = now()
  where o.id = p_id and o.status = 'mengirim';
end;
$$;
revoke all on function public.wa_outbox_claim(int) from public, anon, authenticated;
revoke all on function public.wa_outbox_done(bigint, boolean, text) from public, anon, authenticated;
grant execute on function public.wa_outbox_claim(int) to service_role;
grant execute on function public.wa_outbox_done(bigint, boolean, text) to service_role;

-- ---------------------------------------------------------------------
-- 5. Untuk Dasbor Admin → Roaming (admin Roaming)
-- ---------------------------------------------------------------------
create or replace function public.admin_wa_settings()
returns table (enabled boolean, admin_phone text, base_url text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  return query select s.enabled, s.admin_phone, s.base_url from public.wa_settings s where s.id = 1;
end;
$$;

create or replace function public.admin_set_wa_settings(p_enabled boolean, p_admin_phone text)
returns table (enabled boolean, admin_phone text, base_url text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  ph text;
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  ph := nullif(regexp_replace(coalesce(p_admin_phone, ''), '[^0-9]', '', 'g'), '');
  if ph like '0%' then ph := '62' || substr(ph, 2); end if;
  if ph is not null and ph !~ '^628[1-9][0-9]{7,11}$' then
    raise exception 'Nomor WA admin tidak valid. Contoh: 0812xxxxxxx.' using errcode = 'P0001';
  end if;
  update public.wa_settings s set enabled = coalesce(p_enabled, s.enabled), admin_phone = ph, updated_at = now()
   where s.id = 1;
  return query select s.enabled, s.admin_phone, s.base_url from public.wa_settings s where s.id = 1;
end;
$$;

create or replace function public.admin_wa_outbox(p_limit int default 20)
returns table (id bigint, code text, kind text, target text, status text, attempts int,
               last_error text, created_at timestamptz, sent_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  return query
  select o.id, r.code, o.kind, o.target, o.status, o.attempts, o.last_error, o.created_at, o.sent_at
    from public.wa_outbox o left join public.roaming_orders r on r.id = o.order_id
   order by o.id desc
   limit greatest(1, least(coalesce(p_limit, 20), 100));
end;
$$;
revoke all on function public.admin_wa_settings() from public, anon;
revoke all on function public.admin_set_wa_settings(boolean, text) from public, anon;
revoke all on function public.admin_wa_outbox(int) from public, anon;
grant execute on function public.admin_wa_settings() to authenticated;
grant execute on function public.admin_set_wa_settings(boolean, text) to authenticated;
grant execute on function public.admin_wa_outbox(int) to authenticated;

-- ---------------------------------------------------------------------
-- 6. Cadangan: tiap menit kirim yang masih menunggu (pg_cron + pg_net)
-- ---------------------------------------------------------------------
do $$
begin
  create extension if not exists pg_net;
exception when others then
  raise notice 'pg_net belum aktif (%). Aktifkan di Database → Extensions lalu jalankan ulang file ini.', sqlerrm;
end;
$$;

do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('haramain-kabar-wa', '* * * * *', 'select public.wa_ping()');
exception when others then
  raise notice 'pg_cron belum aktif (%). Pesan tetap dikirim saat dibuat bila pg_net aktif.', sqlerrm;
end;
$$;

notify pgrst, 'reload schema';
