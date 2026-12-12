-- =====================================================================
-- Haramain Life · Peran admin: Super Admin & Admin dengan hak per menu
--
-- Super Admin : semua menu + mengatur siapa admin dan haknya.
-- Admin       : hanya menu yang dicentang Super Admin:
--               statistik (Ringkasan & Log), pengguna, roaming, store, konten, saran.
--
-- Admin yang sudah ada otomatis menjadi Super Admin, jadi tidak ada yang
-- kehilangan akses. File ini menambah dua kolom di tabel admins, menambah
-- fungsi, dan mengganti aturan keamanan (RLS) "admin" menjadi "admin dengan
-- hak menu ini". Tidak ada data yang dihapus.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Kolom peran & hak
alter table public.admins add column if not exists role text not null default 'super';
alter table public.admins add column if not exists permissions text[] not null default '{}';
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins add constraint admins_role_check check (role in ('super', 'admin'));
alter table public.admins drop constraint if exists admins_permissions_check;
alter table public.admins add constraint admins_permissions_check
  check (permissions <@ array['statistik', 'pengguna', 'roaming', 'store', 'konten', 'saran']::text[]);
-- Admin baru lewat SQL manual (docs/SUPABASE.md bagian 5) tetap jadi Super Admin;
-- admin dari dasbor selalu diberi peran secara eksplisit.

-- 2. Fungsi pemeriksa
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()) and role = 'super');
$$;

create or replace function public.admin_can(p_area text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins
     where user_id = (select auth.uid())
       and (role = 'super' or p_area = any (permissions))
  );
$$;

revoke all on function public.is_super_admin() from public, anon;
revoke all on function public.admin_can(text) from public, anon;
grant execute on function public.is_super_admin() to authenticated;
grant execute on function public.admin_can(text) to authenticated;

-- 3. Super Admin mengatur admin.
--    p_role: 'super', 'admin', atau null (cabut). p_permissions dipakai bila p_role = 'admin'.
drop function if exists public.admin_set_admin(uuid, boolean);
create or replace function public.admin_set_admin(p_user uuid, p_role text, p_permissions text[] default '{}')
returns public.admins
language plpgsql
security definer
set search_path = ''
as $$
declare
  perms text[];
  row public.admins;
begin
  if not public.is_super_admin() then
    raise exception 'Khusus Super Admin.' using errcode = '42501';
  end if;
  if p_user is null or not exists (select 1 from auth.users where id = p_user) then
    raise exception 'Akun tidak ditemukan.' using errcode = 'P0001';
  end if;
  if p_user = auth.uid() then
    raise exception 'Peran akun Anda sendiri tidak bisa diubah dari sini.' using errcode = 'P0001';
  end if;
  if p_role is null then
    delete from public.admins where user_id = p_user returning * into row;
    return row;
  end if;
  if p_role not in ('super', 'admin') then
    raise exception 'Peran tidak dikenal.' using errcode = 'P0001';
  end if;
  perms := case when p_role = 'super' then '{}'::text[]
                else (select coalesce(array_agg(distinct x order by x), '{}') from unnest(coalesce(p_permissions, '{}')) x) end;
  if p_role = 'admin' and cardinality(perms) = 0 then
    raise exception 'Pilih minimal satu menu untuk admin ini.' using errcode = 'P0001';
  end if;
  if not perms <@ array['statistik', 'pengguna', 'roaming', 'store', 'konten', 'saran']::text[] then
    raise exception 'Ada menu yang tidak dikenal.' using errcode = 'P0001';
  end if;
  insert into public.admins (user_id, role, permissions) values (p_user, p_role, perms)
  on conflict (user_id) do update set role = excluded.role, permissions = excluded.permissions
  returning * into row;
  return row;
end;
$$;
revoke all on function public.admin_set_admin(uuid, text, text[]) from public, anon;
grant execute on function public.admin_set_admin(uuid, text, text[]) to authenticated;

-- 4. Aturan keamanan tabel & berkas per menu
-- Statistik (juga dipakai "Lihat aktivitas" di menu Pengguna)
drop policy if exists "pengunjung: admin baca" on public.visitors;
create policy "pengunjung: admin baca" on public.visitors for select to authenticated
  using ((select public.admin_can('statistik')) or (select public.admin_can('pengguna')));
drop policy if exists "kunjungan: admin baca" on public.page_views;
create policy "kunjungan: admin baca" on public.page_views for select to authenticated
  using ((select public.admin_can('statistik')) or (select public.admin_can('pengguna')));
drop policy if exists "event: admin baca" on public.events;
create policy "event: admin baca" on public.events for select to authenticated
  using ((select public.admin_can('statistik')) or (select public.admin_can('pengguna')));

-- Konten
drop policy if exists "konten: baca yang terbit" on public.content_items;
create policy "konten: baca yang terbit" on public.content_items for select to anon, authenticated
  using (published or (select public.admin_can('konten')));
drop policy if exists "konten: admin tambah" on public.content_items;
create policy "konten: admin tambah" on public.content_items
  for insert to authenticated with check ((select public.admin_can('konten')));
drop policy if exists "konten: admin ubah" on public.content_items;
create policy "konten: admin ubah" on public.content_items
  for update to authenticated using ((select public.admin_can('konten'))) with check ((select public.admin_can('konten')));
drop policy if exists "konten: admin hapus" on public.content_items;
create policy "konten: admin hapus" on public.content_items
  for delete to authenticated using ((select public.admin_can('konten')));
drop policy if exists "konten: admin unggah" on storage.objects;
create policy "konten: admin unggah" on storage.objects
  for insert to authenticated with check (bucket_id = 'konten' and (select public.admin_can('konten')));
drop policy if exists "konten: admin ubah berkas" on storage.objects;
create policy "konten: admin ubah berkas" on storage.objects
  for update to authenticated using (bucket_id = 'konten' and (select public.admin_can('konten')));
drop policy if exists "konten: admin hapus berkas" on storage.objects;
create policy "konten: admin hapus berkas" on storage.objects
  for delete to authenticated using (bucket_id = 'konten' and (select public.admin_can('konten')));

-- Saran
drop policy if exists "saran: admin baca" on public.saran;
create policy "saran: admin baca" on public.saran
  for select to authenticated using ((select public.admin_can('saran')));
drop policy if exists "saran: admin ubah" on public.saran;
create policy "saran: admin ubah" on public.saran
  for update to authenticated using ((select public.admin_can('saran'))) with check ((select public.admin_can('saran')));
drop policy if exists "saran: admin hapus" on public.saran;
create policy "saran: admin hapus" on public.saran
  for delete to authenticated using ((select public.admin_can('saran')));

-- Roaming
drop policy if exists "roaming_packages: baca" on public.roaming_packages;
create policy "roaming_packages: baca" on public.roaming_packages
  for select to anon, authenticated using (active or (select public.admin_can('roaming')));
drop policy if exists "roaming_packages: admin kelola" on public.roaming_packages;
create policy "roaming_packages: admin kelola" on public.roaming_packages
  for all to authenticated
  using ((select public.admin_can('roaming'))) with check ((select public.admin_can('roaming')));
drop policy if exists "roaming_orders: baca" on public.roaming_orders;
create policy "roaming_orders: baca" on public.roaming_orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.admin_can('roaming')));
drop policy if exists "roaming-bukti: pemilik & admin baca" on storage.objects;
create policy "roaming-bukti: pemilik & admin baca" on storage.objects
  for select to authenticated
  using (bucket_id = 'roaming-bukti'
         and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.admin_can('roaming'))));
drop policy if exists "roaming-bukti: admin hapus" on storage.objects;
create policy "roaming-bukti: admin hapus" on storage.objects
  for delete to authenticated using (bucket_id = 'roaming-bukti' and (select public.admin_can('roaming')));

-- Store
drop policy if exists "store_products: baca" on public.store_products;
create policy "store_products: baca" on public.store_products
  for select to anon, authenticated using (active or (select public.admin_can('store')));
drop policy if exists "store_products: admin kelola" on public.store_products;
create policy "store_products: admin kelola" on public.store_products
  for all to authenticated
  using ((select public.admin_can('store'))) with check ((select public.admin_can('store')));
drop policy if exists "store_orders: baca" on public.store_orders;
create policy "store_orders: baca" on public.store_orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.admin_can('store')));
drop policy if exists "produk & ebook: admin kelola" on storage.objects;
create policy "produk & ebook: admin kelola" on storage.objects
  for all to authenticated
  using (bucket_id in ('produk', 'ebook') and (select public.admin_can('store')))
  with check (bucket_id in ('produk', 'ebook') and (select public.admin_can('store')));
drop policy if exists "store-bukti: pemilik & admin baca" on storage.objects;
create policy "store-bukti: pemilik & admin baca" on storage.objects
  for select to authenticated
  using (bucket_id = 'store-bukti'
         and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.admin_can('store'))));
drop policy if exists "store-bukti: admin hapus" on storage.objects;
create policy "store-bukti: admin hapus" on storage.objects
  for delete to authenticated using (bucket_id = 'store-bukti' and (select public.admin_can('store')));

-- 5. Fungsi admin yang sudah ada, kini memeriksa hak menu
--    (isi sama dengan versi sebelumnya; hanya baris pemeriksaan admin yang berubah)
create or replace function public.admin_dashboard(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days  integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_tz    text := 'Asia/Riyadh';
  v_from  timestamptz;
  v_out   jsonb;
begin
  if not public.admin_can('statistik') then
    raise exception 'Akses ditolak: hanya admin' using errcode = '42501';
  end if;

  -- awal hari (AST) v_days-1 hari lalu
  v_from := (date_trunc('day', now() at time zone v_tz) - make_interval(days => v_days - 1)) at time zone v_tz;

  with pv as (
    select * from public.page_views where created_at >= v_from
  ),
  days as (
    select generate_series(
      (now() at time zone v_tz)::date - (v_days - 1),
      (now() at time zone v_tz)::date,
      interval '1 day'
    )::date as day
  ),
  daily as (
    select d.day,
           count(pv.id)                  as views,
           count(distinct pv.visitor_id) as visitors
    from days d
    left join pv on (pv.created_at at time zone v_tz)::date = d.day
    group by d.day
    order by d.day
  ),
  active_visitors as (
    select v.* from public.visitors v
    where exists (select 1 from pv where pv.visitor_id = v.id)
  )
  select jsonb_build_object(
    'days', v_days,
    'generated_at', now(),
    'totals', jsonb_build_object(
      'views',            (select count(*) from pv),
      'visitors',         (select count(distinct visitor_id) from pv),
      'new_visitors',     (select count(*) from public.visitors where first_seen >= v_from),
      'all_visitors',     (select count(*) from public.visitors),
      'users',            (select count(*) from auth.users),
      'new_users',        (select count(*) from auth.users where created_at >= v_from),
      'standalone',       (select count(*) from active_visitors where standalone),
      'today_views',      (select count(*) from pv where (created_at at time zone v_tz)::date = (now() at time zone v_tz)::date),
      'today_visitors',   (select count(distinct visitor_id) from pv where (created_at at time zone v_tz)::date = (now() at time zone v_tz)::date),
      'journal_entries',  (select count(*) from public.journal_entries where created_at >= v_from)
    ),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'views', views, 'visitors', visitors) order by day), '[]'::jsonb) from daily),
    'pages', (select coalesce(jsonb_agg(x order by (x->>'views')::int desc), '[]'::jsonb) from (
                select jsonb_build_object('path', path, 'views', count(*), 'visitors', count(distinct visitor_id)) as x
                from pv group by path order by count(*) desc limit 15) s),
    'devices',  (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(device, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select device, count(*) n from active_visitors group by device) s),
    'os',       (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(os, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select os, count(*) n from active_visitors group by os) s),
    'browsers', (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(browser, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select browser, count(*) n from active_visitors group by browser) s),
    'langs',    (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(lang, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select lang, count(*) n from active_visitors group by lang) s),
    'cities',   (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(city, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select city, count(*) n from active_visitors group by city) s),
    'referrers',(select coalesce(jsonb_agg(jsonb_build_object('key', referrer_host, 'n', n) order by n desc), '[]'::jsonb)
                 from (select referrer_host, count(*) n from pv where referrer_host is not null group by referrer_host order by n desc limit 10) s),
    'events',   (select coalesce(jsonb_agg(jsonb_build_object('key', name, 'n', n) order by n desc), '[]'::jsonb)
                 from (select name, count(*) n from public.events where created_at >= v_from group by name) s),
    'hours',    (select coalesce(jsonb_agg(jsonb_build_object('hour', h, 'n', n) order by h), '[]'::jsonb)
                 from (select extract(hour from created_at at time zone v_tz)::int h, count(*) n from pv group by 1) s)
  ) into v_out;

  return v_out;
end;
$$;

drop function if exists public.admin_users(text, integer, integer);
create or replace function public.admin_users(
  p_search text default null,
  p_limit  integer default 50,
  p_offset integer default 0
)
returns table (
  id                 uuid,
  email              text,
  full_name          text,
  phone              text,
  location           text,
  created_at         timestamptz,
  last_sign_in_at    timestamptz,
  email_confirmed_at timestamptz,
  is_admin           boolean,
  admin_role         text,
  admin_permissions  text[],
  journal_count      bigint,
  total_count        bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_q text := nullif(trim(coalesce(p_search, '')), '');
begin
  if not public.admin_can('pengguna') then
    raise exception 'Akses ditolak: hanya admin' using errcode = '42501';
  end if;

  return query
  with base as (
    select u.id, u.email::text as email, p.full_name, p.phone, p.location,
           u.created_at, u.last_sign_in_at, u.email_confirmed_at
    from auth.users u
    left join public.profiles p on p.id = u.id
    where v_q is null
       or u.email ilike '%' || v_q || '%'
       or p.full_name ilike '%' || v_q || '%'
       or p.phone ilike '%' || v_q || '%'
       or p.location ilike '%' || v_q || '%'
  )
  select b.id, b.email, b.full_name, b.phone, b.location, b.created_at, b.last_sign_in_at, b.email_confirmed_at,
         exists (select 1 from public.admins a where a.user_id = b.id),
         (select a.role from public.admins a where a.user_id = b.id),
         (select a.permissions from public.admins a where a.user_id = b.id),
         (select count(*) from public.journal_entries j where j.user_id = b.id),
         count(*) over ()
  from base b
  order by b.created_at desc
  limit greatest(1, least(coalesce(p_limit, 50), 200))
  offset greatest(0, coalesce(p_offset, 0));
end;
$$;
revoke all on function public.admin_users(text, integer, integer) from public, anon;
grant execute on function public.admin_users(text, integer, integer) to authenticated;

create or replace function public.admin_set_roaming_status(p_order uuid, p_status text, p_note text default null)
returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.roaming_orders;
begin
  if not public.admin_can('roaming') then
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

create or replace function public.admin_set_store_shipping(p_order uuid, p_cost int, p_note text default null)
returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.store_orders;
begin
  if not public.admin_can('store') then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  if p_cost is null or p_cost < 0 or p_cost > 5000000 then
    raise exception 'Ongkir tidak valid.' using errcode = 'P0001';
  end if;
  update public.store_orders set
    shipping_cost   = p_cost,
    amount          = subtotal + p_cost + unique_code,
    status          = 'menunggu_bayar',
    shipping_set_at = now(),
    admin_note      = nullif(btrim(coalesce(p_note, '')), '')
  where id = p_order and has_physical and status in ('menunggu_ongkir', 'menunggu_bayar')
  returning * into row;
  if not found then
    raise exception 'Ongkir hanya bisa diisi sebelum pembayaran.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

create or replace function public.admin_set_store_status(
  p_order uuid, p_status text, p_note text default null,
  p_courier text default null, p_tracking text default null
) returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  cur public.store_orders;
  row public.store_orders;
  it jsonb;
  verifying boolean;
begin
  if not public.admin_can('store') then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  if p_status not in ('menunggu_bayar', 'diproses', 'dikirim', 'selesai', 'dibatalkan') then
    raise exception 'Status tidak dikenal.' using errcode = 'P0001';
  end if;
  select * into cur from public.store_orders where id = p_order for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.' using errcode = 'P0001';
  end if;
  if cur.status = 'dibatalkan' then
    raise exception 'Pesanan sudah dibatalkan.' using errcode = 'P0001';
  end if;
  if p_status in ('diproses', 'dikirim', 'selesai') and cur.amount is null then
    raise exception 'Isi ongkir dulu.' using errcode = 'P0001';
  end if;
  if p_status = 'dikirim' and (not cur.has_physical
     or btrim(coalesce(p_courier, '')) = '' or btrim(coalesce(p_tracking, '')) = '') then
    raise exception 'Isi nama kurir dan nomor resi.' using errcode = 'P0001';
  end if;

  verifying := p_status in ('diproses', 'dikirim', 'selesai') and cur.verified_at is null;
  if verifying then
    for it in select * from jsonb_array_elements(cur.items) loop
      update public.store_products
         set stock = greatest(stock - (it->>'qty')::int, 0)
       where id = it->>'product_id' and stock is not null;
    end loop;
  elsif p_status = 'dibatalkan' and cur.verified_at is not null then
    for it in select * from jsonb_array_elements(cur.items) loop
      update public.store_products
         set stock = stock + (it->>'qty')::int
       where id = it->>'product_id' and stock is not null;
    end loop;
  end if;

  update public.store_orders set
    status       = p_status,
    admin_note   = nullif(btrim(coalesce(p_note, '')), ''),
    verified_at  = case when p_status in ('diproses', 'dikirim', 'selesai') then coalesce(verified_at, now()) else verified_at end,
    courier      = case when p_status = 'dikirim' then btrim(p_courier) else courier end,
    tracking_no  = case when p_status = 'dikirim' then btrim(p_tracking) else tracking_no end,
    shipped_at   = case when p_status = 'dikirim' then now() else shipped_at end,
    completed_at = case when p_status = 'selesai' then now() else completed_at end,
    cancelled_at = case when p_status = 'dibatalkan' then now() else cancelled_at end
  where id = p_order
  returning * into row;
  return row;
end;
$$;

create or replace function public.admin_bukti_tak_terpakai(p_days integer default 7)
returns table (bucket text, name text, created_at timestamptz)
language plpgsql
stable
set search_path = ''
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  return query
  select o.bucket_id::text, o.name::text, o.created_at
    from storage.objects o
   where o.bucket_id in ('roaming-bukti', 'store-bukti')
     and o.created_at < now() - make_interval(days => greatest(1, coalesce(p_days, 7)))
     and not exists (select 1 from public.roaming_orders r where r.proof_path = o.name)
     and not exists (select 1 from public.store_orders s where s.proof_path = o.name)
   order by o.created_at
   limit 1000;
end;
$$;


notify pgrst, 'reload schema';
