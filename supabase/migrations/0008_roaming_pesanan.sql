-- =====================================================================
-- Haramain Life · Pemesanan paket roaming di dalam aplikasi
-- Alur: pengguna pilih paket → pesanan dibuat (nominal + kode unik) →
-- transfer & unggah bukti → admin verifikasi → admin suntik paket →
-- tandai Aktif. Pengguna memantau status di aplikasi.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Katalog paket (harga diatur admin; dibaca semua orang)
create table if not exists public.roaming_packages (
  id          text primary key,
  operator    text not null check (operator in ('Telkomsel', 'Indosat', 'Tri', 'XL', 'by.U')),
  quota       text not null,
  days        int  not null check (days between 1 and 365),
  price       int  not null check (price between 1000 and 50000000),
  best_value  boolean not null default false,
  active      boolean not null default true,
  sort        int not null default 0,
  updated_at  timestamptz not null default now()
);

drop trigger if exists roaming_packages_touch on public.roaming_packages;
create trigger roaming_packages_touch before update on public.roaming_packages
  for each row execute function public.touch_updated_at();

insert into public.roaming_packages (id, operator, quota, days, price, best_value, sort) values
  ('tsel-1', 'Telkomsel', '1 GB', 1, 55000, false, 101),
  ('tsel-2', 'Telkomsel', '3 GB', 3, 100000, false, 102),
  ('tsel-3', 'Telkomsel', '5 GB', 12, 280000, false, 103),
  ('tsel-4', 'Telkomsel', '10 GB', 12, 300000, false, 104),
  ('tsel-5', 'Telkomsel', '10 GB', 17, 375000, false, 105),
  ('tsel-6', 'Telkomsel', '20 GB', 17, 420000, false, 106),
  ('tsel-7', 'Telkomsel', '50 GB', 12, 395000, true, 107),
  ('tsel-8', 'Telkomsel', '15 GB', 20, 490000, false, 108),
  ('tsel-9', 'Telkomsel', '23 GB', 30, 700000, false, 109),
  ('isat-1', 'Indosat', '7 GB', 12, 255000, false, 201),
  ('isat-2', 'Indosat', '15 GB', 12, 350000, false, 202),
  ('isat-3', 'Indosat', '51 GB', 12, 410000, true, 203),
  ('isat-4', 'Indosat', '71 GB', 15, 510000, false, 204),
  ('tri-1', 'Tri', '7 GB', 12, 255000, false, 301),
  ('tri-2', 'Tri', '15 GB', 15, 350000, false, 302),
  ('tri-3', 'Tri', '20 GB', 30, 700000, false, 303),
  ('tri-4', 'Tri', '25 GB', 45, 800000, false, 304),
  ('tri-5', 'Tri', '51 GB', 12, 410000, false, 305),
  ('tri-6', 'Tri', '71 GB', 15, 510000, false, 306),
  ('xl-1', 'XL', '2 GB', 45, 180000, false, 401),
  ('xl-2', 'XL', '5 GB', 10, 285000, false, 402),
  ('xl-3', 'XL', '10 GB', 15, 365000, false, 403),
  ('xl-4', 'XL', '10 GB', 20, 385000, false, 404),
  ('xl-5', 'XL', '20 GB', 45, 635000, false, 405),
  ('xl-6', 'XL', '25 GB', 60, 775000, false, 406),
  ('byu-1', 'by.U', '5 GB', 12, 310000, false, 501),
  ('byu-2', 'by.U', '10 GB', 17, 425000, false, 502),
  ('byu-3', 'by.U', '15 GB', 20, 560000, false, 503),
  ('byu-4', 'by.U', '23 GB', 30, 800000, false, 504),
  ('byu-5', 'by.U', '30 GB', 45, 960000, false, 505)
on conflict (id) do nothing;

alter table public.roaming_packages enable row level security;

drop policy if exists "roaming_packages: baca" on public.roaming_packages;
create policy "roaming_packages: baca" on public.roaming_packages
  for select to anon, authenticated using (active or (select public.is_admin()));

drop policy if exists "roaming_packages: admin kelola" on public.roaming_packages;
create policy "roaming_packages: admin kelola" on public.roaming_packages
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.roaming_packages to anon, authenticated;
grant insert, update, delete on public.roaming_packages to authenticated;

-- 2. Pesanan
create table if not exists public.roaming_orders (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  user_id       uuid not null references auth.users (id) on delete cascade,
  package_id    text not null references public.roaming_packages (id),
  operator      text not null,
  quota         text not null,
  days          int  not null,
  price         int  not null,
  unique_code   int  not null check (unique_code between 1 and 999),
  amount        int  not null,
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 100),
  phone         text not null check (phone ~ '^628[1-9][0-9]{7,11}$'),
  active_date   date not null,
  bank          text not null check (bank in ('bsi', 'mandiri', 'bni')),
  proof_path    text,
  status        text not null default 'menunggu_bayar'
                check (status in ('menunggu_bayar', 'menunggu_verifikasi', 'diproses', 'aktif', 'dibatalkan')),
  admin_note    text check (admin_note is null or char_length(admin_note) <= 500),
  created_at    timestamptz not null default now(),
  paid_at       timestamptz,
  verified_at   timestamptz,
  activated_at  timestamptz,
  cancelled_at  timestamptz,
  updated_at    timestamptz not null default now()
);
create index if not exists roaming_orders_user_idx on public.roaming_orders (user_id, created_at desc);
create index if not exists roaming_orders_status_idx on public.roaming_orders (status, created_at desc);

drop trigger if exists roaming_orders_touch on public.roaming_orders;
create trigger roaming_orders_touch before update on public.roaming_orders
  for each row execute function public.touch_updated_at();

alter table public.roaming_orders enable row level security;

-- Pengguna hanya melihat pesanannya sendiri; admin melihat semua.
-- Tidak ada insert/update langsung: semua lewat fungsi di bawah.
drop policy if exists "roaming_orders: baca" on public.roaming_orders;
create policy "roaming_orders: baca" on public.roaming_orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

grant select on public.roaming_orders to authenticated;

-- 3. Fungsi pengguna
create or replace function public.create_roaming_order(
  p_package text, p_name text, p_phone text, p_active_date date, p_bank text
) returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  pkg public.roaming_packages;
  phone text;
  ucode int;
  row public.roaming_orders;
begin
  if uid is null then
    raise exception 'Silakan masuk terlebih dahulu.' using errcode = 'P0001';
  end if;
  select * into pkg from public.roaming_packages where id = p_package and active;
  if not found then
    raise exception 'Paket tidak tersedia.' using errcode = 'P0001';
  end if;
  phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if phone like '0%' then phone := '62' || substr(phone, 2); end if;
  if phone !~ '^628[1-9][0-9]{7,11}$' then
    raise exception 'Nomor HP tidak valid. Gunakan nomor Indonesia, mis. 0812xxxx.' using errcode = 'P0001';
  end if;
  if p_active_date is null or p_active_date < (now() at time zone 'Asia/Jakarta')::date
     or p_active_date > (now() at time zone 'Asia/Jakarta')::date + 180 then
    raise exception 'Tanggal aktif tidak valid.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.roaming_orders
      where user_id = uid and status in ('menunggu_bayar', 'menunggu_verifikasi')) >= 5 then
    raise exception 'Masih ada 5 pesanan yang belum selesai. Selesaikan atau batalkan dulu.' using errcode = 'P0001';
  end if;
  ucode := 1 + floor(random() * 999)::int;
  insert into public.roaming_orders (
    code, user_id, package_id, operator, quota, days, price, unique_code, amount,
    customer_name, phone, active_date, bank
  ) values (
    'RM' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || upper(substr(md5(random()::text), 1, 4)),
    uid, pkg.id, pkg.operator, pkg.quota, pkg.days, pkg.price, ucode, pkg.price + ucode,
    btrim(p_name), phone, p_active_date, p_bank
  ) returning * into row;
  return row;
end;
$$;

create or replace function public.submit_roaming_proof(p_order uuid, p_path text)
returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.roaming_orders;
begin
  if p_path is null or p_path not like (auth.uid()::text || '/%') then
    raise exception 'Berkas bukti tidak valid.' using errcode = 'P0001';
  end if;
  update public.roaming_orders
     set proof_path = p_path, status = 'menunggu_verifikasi', paid_at = now(), admin_note = null
   where id = p_order and user_id = auth.uid()
     and status in ('menunggu_bayar', 'menunggu_verifikasi')
  returning * into row;
  if not found then
    raise exception 'Pesanan tidak ditemukan atau sudah diproses.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

create or replace function public.cancel_roaming_order(p_order uuid)
returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.roaming_orders;
begin
  update public.roaming_orders
     set status = 'dibatalkan', cancelled_at = now()
   where id = p_order and user_id = auth.uid() and status = 'menunggu_bayar'
  returning * into row;
  if not found then
    raise exception 'Pesanan tidak bisa dibatalkan.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

-- 4. Fungsi admin: ubah status (verifikasi, tolak bukti, aktif, batal)
create or replace function public.admin_set_roaming_status(p_order uuid, p_status text, p_note text default null)
returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.roaming_orders;
begin
  if not public.is_admin() then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  if p_status not in ('menunggu_bayar', 'menunggu_verifikasi', 'diproses', 'aktif', 'dibatalkan') then
    raise exception 'Status tidak dikenal.' using errcode = 'P0001';
  end if;
  update public.roaming_orders set
    status       = p_status,
    admin_note   = nullif(btrim(coalesce(p_note, '')), ''),
    verified_at  = case when p_status in ('diproses', 'aktif') then coalesce(verified_at, now()) else verified_at end,
    activated_at = case when p_status = 'aktif' then now() else activated_at end,
    cancelled_at = case when p_status = 'dibatalkan' then now() else cancelled_at end
  where id = p_order
  returning * into row;
  if not found then
    raise exception 'Pesanan tidak ditemukan.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

revoke all on function public.create_roaming_order(text, text, text, date, text) from public, anon;
revoke all on function public.submit_roaming_proof(uuid, text) from public, anon;
revoke all on function public.cancel_roaming_order(uuid) from public, anon;
revoke all on function public.admin_set_roaming_status(uuid, text, text) from public, anon;
grant execute on function public.create_roaming_order(text, text, text, date, text) to authenticated;
grant execute on function public.submit_roaming_proof(uuid, text) to authenticated;
grant execute on function public.cancel_roaming_order(uuid) to authenticated;
grant execute on function public.admin_set_roaming_status(uuid, text, text) to authenticated;

-- 5. Storage: bucket privat "roaming-bukti" untuk bukti transfer (maks. 5 MB)
--    Pengguna unggah ke folder <user_id>/…; hanya pemilik & admin yang bisa membuka.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('roaming-bukti', 'roaming-bukti', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "roaming-bukti: pemilik unggah" on storage.objects;
create policy "roaming-bukti: pemilik unggah" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'roaming-bukti' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "roaming-bukti: pemilik & admin baca" on storage.objects;
create policy "roaming-bukti: pemilik & admin baca" on storage.objects
  for select to authenticated
  using (bucket_id = 'roaming-bukti'
         and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));

drop policy if exists "roaming-bukti: admin hapus" on storage.objects;
create policy "roaming-bukti: admin hapus" on storage.objects
  for delete to authenticated using (bucket_id = 'roaming-bukti' and (select public.is_admin()));

notify pgrst, 'reload schema';
