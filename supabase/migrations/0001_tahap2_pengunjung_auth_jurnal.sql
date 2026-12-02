-- =====================================================================
-- Haramain Life · Tahap 2
-- Pencatatan pengunjung anonim, profil pengguna, jurnal ibadah, admin.
--
-- Cara pakai: Supabase Dashboard → SQL Editor → New query →
-- tempel seluruh isi file ini → Run. Aman dijalankan ulang.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PROFIL PENGGUNA (dibuat otomatis saat mendaftar)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 120),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profil: baca milik sendiri" on public.profiles;
create policy "profil: baca milik sendiri" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "profil: ubah milik sendiri" on public.profiles;
create policy "profil: ubah milik sendiri" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 120))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 2. ADMIN (boleh melihat statistik & log). Isi manual, lihat bagian 7.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

drop policy if exists "admin: lihat diri sendiri" on public.admins;
create policy "admin: lihat diri sendiri" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 3. PENGUNJUNG & LOG KUNJUNGAN (anonim, tanpa alamat IP)
-- ---------------------------------------------------------------------
create table if not exists public.visitors (
  id             uuid primary key,                -- ID acak yang dibuat di perangkat pengunjung
  user_id        uuid references auth.users (id) on delete set null,
  first_seen     timestamptz not null default now(),
  last_seen      timestamptz not null default now(),
  visit_count    integer not null default 1,
  device         text,                             -- mobile / tablet / desktop
  browser        text,                             -- chrome / safari / firefox / ...
  os             text,                             -- android / ios / windows / ...
  lang           text,                             -- id / en
  city           text,                             -- makkah / madinah (pilihan di aplikasi)
  standalone     boolean not null default false    -- dibuka sebagai aplikasi terpasang
);

create table if not exists public.page_views (
  id            bigint generated always as identity primary key,
  visitor_id    uuid not null references public.visitors (id) on delete cascade,
  user_id       uuid references auth.users (id) on delete set null,
  path          text not null,
  referrer_host text,
  created_at    timestamptz not null default now()
);

create table if not exists public.events (
  id          bigint generated always as identity primary key,
  visitor_id  uuid not null references public.visitors (id) on delete cascade,
  user_id     uuid references auth.users (id) on delete set null,
  name        text not null,
  path        text,
  props       jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists page_views_created_idx on public.page_views (created_at desc);
create index if not exists page_views_path_idx on public.page_views (path);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_name_idx on public.events (name);
create index if not exists visitors_last_seen_idx on public.visitors (last_seen desc);

alter table public.visitors enable row level security;
alter table public.page_views enable row level security;
alter table public.events enable row level security;

-- Pengunjung TIDAK bisa membaca log siapa pun; hanya admin.
drop policy if exists "pengunjung: admin baca" on public.visitors;
create policy "pengunjung: admin baca" on public.visitors for select to authenticated using (public.is_admin());
drop policy if exists "kunjungan: admin baca" on public.page_views;
create policy "kunjungan: admin baca" on public.page_views for select to authenticated using (public.is_admin());
drop policy if exists "event: admin baca" on public.events;
create policy "event: admin baca" on public.events for select to authenticated using (public.is_admin());

-- Penulisan hanya lewat fungsi di bawah (memvalidasi & membatasi panjang data).
create or replace function public.track_page_view(
  p_visitor_id uuid,
  p_path       text,
  p_referrer   text default null,
  p_device     text default null,
  p_browser    text default null,
  p_os         text default null,
  p_lang       text default null,
  p_city       text default null,
  p_standalone boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if p_visitor_id is null or p_path is null then
    return;
  end if;

  insert into public.visitors as v (id, user_id, device, browser, os, lang, city, standalone)
  values (p_visitor_id, v_user, left(p_device, 20), left(p_browser, 20), left(p_os, 20), left(p_lang, 5), left(p_city, 20), coalesce(p_standalone, false))
  on conflict (id) do update set
    last_seen   = now(),
    -- kunjungan baru dihitung bila jeda > 30 menit
    visit_count = v.visit_count + case when v.last_seen < now() - interval '30 minutes' then 1 else 0 end,
    user_id     = coalesce(v_user, v.user_id),
    device      = coalesce(excluded.device, v.device),
    browser     = coalesce(excluded.browser, v.browser),
    os          = coalesce(excluded.os, v.os),
    lang        = coalesce(excluded.lang, v.lang),
    city        = coalesce(excluded.city, v.city),
    standalone  = excluded.standalone or v.standalone;

  insert into public.page_views (visitor_id, user_id, path, referrer_host)
  values (p_visitor_id, v_user, left(p_path, 200), left(p_referrer, 100));
end;
$$;

create or replace function public.track_event(
  p_visitor_id uuid,
  p_name       text,
  p_path       text default null,
  p_props      jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_visitor_id is null or p_name is null then
    return;
  end if;
  -- event hanya dicatat untuk pengunjung yang sudah tercatat
  if not exists (select 1 from public.visitors where id = p_visitor_id) then
    return;
  end if;
  insert into public.events (visitor_id, user_id, name, path, props)
  values (
    p_visitor_id,
    auth.uid(),
    left(p_name, 50),
    left(p_path, 200),
    case when pg_column_size(p_props) <= 2000 then coalesce(p_props, '{}'::jsonb) else '{}'::jsonb end
  );
end;
$$;

revoke all on function public.track_page_view(uuid, text, text, text, text, text, text, text, boolean) from public;
revoke all on function public.track_event(uuid, text, text, jsonb) from public;
grant execute on function public.track_page_view(uuid, text, text, text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.track_event(uuid, text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. JURNAL IBADAH (hanya pemiliknya yang bisa membaca & mengubah)
-- ---------------------------------------------------------------------
create table if not exists public.journal_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('tawaf', 'sai', 'quran', 'jamaah', 'dua', 'other')),
  amount      integer check (amount is null or (amount >= 0 and amount <= 10000)),
  place       text check (place is null or place in ('makkah', 'madinah', 'other')),
  note        text check (note is null or char_length(note) <= 1000),
  done_at     timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

create index if not exists journal_user_idx on public.journal_entries (user_id, done_at desc);

alter table public.journal_entries enable row level security;

drop policy if exists "jurnal: baca milik sendiri" on public.journal_entries;
create policy "jurnal: baca milik sendiri" on public.journal_entries
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "jurnal: tambah milik sendiri" on public.journal_entries;
create policy "jurnal: tambah milik sendiri" on public.journal_entries
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "jurnal: ubah milik sendiri" on public.journal_entries;
create policy "jurnal: ubah milik sendiri" on public.journal_entries
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "jurnal: hapus milik sendiri" on public.journal_entries;
create policy "jurnal: hapus milik sendiri" on public.journal_entries
  for delete to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 5. RINGKASAN UNTUK HALAMAN ADMIN (tahap 3) — hanya bisa dibaca admin
-- ---------------------------------------------------------------------
create or replace view public.daily_stats
with (security_invoker = true) as
select
  date_trunc('day', created_at at time zone 'Asia/Riyadh')::date as day,
  count(*)                                                    as page_views,
  count(distinct visitor_id)                                  as visitors
from public.page_views
group by 1;

-- ---------------------------------------------------------------------
-- 6. PEMBERSIHAN LOG LAMA (opsional; jalankan berkala bila perlu)
--    delete from public.page_views where created_at < now() - interval '13 months';
--    delete from public.events     where created_at < now() - interval '13 months';
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- 7. MENJADIKAN AKUN ANDA ADMIN — jalankan SETELAH Anda mendaftar di aplikasi:
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'EMAIL_ANDA@contoh.com';
-- ---------------------------------------------------------------------
