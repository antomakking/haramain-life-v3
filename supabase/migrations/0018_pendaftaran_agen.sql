-- =====================================================================
-- Haramain Life · Pendaftaran agen
-- - Pengguna yang sudah masuk mengisi formulir di /daftar-agen.
-- - Admin Roaming meninjau di Dasbor Admin → Roaming → Agen & komisi:
--   setujui (buat kode agen, langsung terhubung ke akun pendaftar) atau tolak (dengan catatan).
-- - Satu akun hanya boleh punya satu pendaftaran yang menunggu, dan tidak bisa
--   mendaftar bila sudah menjadi agen.
--
-- Jalankan SETELAH 0016_agen_roaming.sql dan 0017_dasbor_agen.sql.
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Tabel pendaftaran
create table if not exists public.agent_applications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  name          text not null check (char_length(btrim(name)) between 2 and 100),
  phone         text not null check (phone ~ '^628[1-9][0-9]{7,11}$'),
  city          text not null check (char_length(btrim(city)) between 2 and 80),
  background    text not null check (background in ('jamaah', 'pembimbing', 'travel', 'konter', 'lainnya')),
  plan          text check (plan is null or char_length(plan) <= 500),
  wanted_code   text check (wanted_code is null or wanted_code ~ '^[A-Z0-9]{3,20}$'),
  agreed_at     timestamptz not null default now(),
  status        text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak')),
  admin_note    text check (admin_note is null or char_length(admin_note) <= 300),
  agent_id      uuid references public.roaming_agents (id) on delete set null,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now()
);

create unique index if not exists agent_applications_one_open on public.agent_applications (user_id) where status = 'menunggu';
create index if not exists agent_applications_status_idx on public.agent_applications (status, created_at desc);

alter table public.agent_applications enable row level security;

drop policy if exists "agent_applications: lihat milik sendiri" on public.agent_applications;
create policy "agent_applications: lihat milik sendiri" on public.agent_applications
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.admin_can('roaming')));

-- Menulis hanya lewat fungsi di bawah
revoke all on public.agent_applications from anon, authenticated;
grant select on public.agent_applications to authenticated;

-- 2. Kirim pendaftaran (pengguna yang sudah masuk)
create or replace function public.submit_agent_application(
  p_name text, p_phone text, p_city text, p_background text, p_plan text default null, p_wanted_code text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  new_id uuid;
begin
  if uid is null then
    raise exception 'Masuk dulu untuk mendaftar sebagai agen.' using errcode = '42501';
  end if;
  if exists (select 1 from public.roaming_agents where user_id = uid) then
    raise exception 'Akun ini sudah terdaftar sebagai agen. Buka Dasbor Agen.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.agent_applications where user_id = uid and status = 'menunggu') then
    raise exception 'Pendaftaran Anda sedang ditinjau admin.' using errcode = 'P0001';
  end if;
  if not public.rate_ok('agen-daftar:' || uid::text, 5, 86400) then
    raise exception 'Terlalu sering mendaftar. Coba lagi besok.' using errcode = 'P0001';
  end if;
  insert into public.agent_applications (user_id, name, phone, city, background, plan, wanted_code)
  values (
    uid, btrim(p_name), btrim(p_phone), btrim(p_city), p_background,
    nullif(btrim(coalesce(p_plan, '')), ''),
    nullif(upper(btrim(coalesce(p_wanted_code, ''))), '')
  )
  returning id into new_id;
  return new_id;
end;
$$;

-- 3. Admin: daftar pendaftaran beserta email akun
create or replace function public.admin_agent_applications(p_status text default 'menunggu')
returns table (
  id uuid, user_id uuid, user_email text, name text, phone text, city text, background text,
  plan text, wanted_code text, status text, admin_note text, agent_id uuid, reviewed_at timestamptz, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  return query
  select p.id, p.user_id, u.email::text, p.name, p.phone, p.city, p.background,
         p.plan, p.wanted_code, p.status, p.admin_note, p.agent_id, p.reviewed_at, p.created_at
    from public.agent_applications p
    left join auth.users u on u.id = p.user_id
   where p_status = 'semua' or p.status = p_status
   order by (p.status = 'menunggu') desc, p.created_at desc
   limit 200;
end;
$$;

-- 4. Admin: setujui (buat agen + hubungkan akun) atau tolak
create or replace function public.admin_review_agent_application(
  p_id uuid, p_approve boolean, p_code text default null, p_commission int default 20000, p_note text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  app public.agent_applications;
  c text := upper(btrim(coalesce(p_code, '')));
  new_agent uuid;
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  select * into app from public.agent_applications where id = p_id for update;
  if not found then
    raise exception 'Pendaftaran tidak ditemukan.' using errcode = 'P0001';
  end if;
  if app.status <> 'menunggu' then
    raise exception 'Pendaftaran ini sudah ditinjau.' using errcode = 'P0001';
  end if;

  if not p_approve then
    update public.agent_applications
       set status = 'ditolak', admin_note = nullif(btrim(coalesce(p_note, '')), ''), reviewed_at = now()
     where id = p_id;
    return null;
  end if;

  if c !~ '^[A-Z0-9]{3,20}$' then
    raise exception 'Kode agen 3–20 huruf/angka, tanpa spasi.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.roaming_agents where code = c) then
    raise exception 'Kode % sudah dipakai agen lain.', c using errcode = 'P0001';
  end if;
  if exists (select 1 from public.roaming_agents where user_id = app.user_id) then
    raise exception 'Akun pendaftar sudah terhubung ke agen lain.' using errcode = 'P0001';
  end if;

  insert into public.roaming_agents (code, name, phone, commission, active, note, user_id)
  values (c, app.name, app.phone, coalesce(p_commission, 20000), true,
          left('Daftar lewat aplikasi · ' || app.city || coalesce(' · ' || nullif(btrim(coalesce(p_note, '')), ''), ''), 300),
          app.user_id)
  returning id into new_agent;

  update public.agent_applications
     set status = 'disetujui', agent_id = new_agent, admin_note = nullif(btrim(coalesce(p_note, '')), ''), reviewed_at = now()
   where id = p_id;
  return c;
end;
$$;

revoke all on function public.submit_agent_application(text, text, text, text, text, text) from public, anon;
revoke all on function public.admin_agent_applications(text) from public, anon;
revoke all on function public.admin_review_agent_application(uuid, boolean, text, int, text) from public, anon;
grant execute on function public.submit_agent_application(text, text, text, text, text, text) to authenticated;
grant execute on function public.admin_agent_applications(text) to authenticated;
grant execute on function public.admin_review_agent_application(uuid, boolean, text, int, text) to authenticated;

notify pgrst, 'reload schema';
