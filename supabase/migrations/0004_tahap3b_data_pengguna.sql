-- =====================================================================
-- Haramain Life · Tahap 3b
-- No. HP & lokasi (diisi pengguna sendiri) + daftar pengguna untuk admin.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Kolom baru di profil
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists location text;

alter table public.profiles drop constraint if exists profiles_phone_check;
alter table public.profiles add constraint profiles_phone_check
  check (phone is null or phone ~ '^\+?[0-9]{8,15}$');

alter table public.profiles drop constraint if exists profiles_location_check;
alter table public.profiles add constraint profiles_location_check
  check (location is null or char_length(location) <= 80);

-- 2. Saat mendaftar, salin nama, no. HP & lokasi dari formulir
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text := regexp_replace(coalesce(new.raw_user_meta_data ->> 'phone', ''), '[^0-9+]', '', 'g');
begin
  insert into public.profiles (id, full_name, phone, location)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 120),
    case when v_phone ~ '^\+?[0-9]{8,15}$' then v_phone else null end,
    nullif(left(trim(coalesce(new.raw_user_meta_data ->> 'location', '')), 80), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- 3. Daftar pengguna untuk admin (email ada di auth.users, jadi lewat fungsi khusus)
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
  if not public.is_admin() then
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
         (select count(*) from public.journal_entries j where j.user_id = b.id),
         count(*) over ()
  from base b
  order by b.created_at desc
  limit greatest(1, least(coalesce(p_limit, 50), 200))
  offset greatest(0, coalesce(p_offset, 0));
end;
$$;

revoke all on function public.admin_users(text, integer, integer) from public;
grant execute on function public.admin_users(text, integer, integer) to authenticated;

-- Profil (kolom baru ikut hak akses yang sudah ada)
grant select, update on public.profiles to authenticated;

notify pgrst, 'reload schema';
