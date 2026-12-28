-- 0021: Kode agen minimal 5, maksimal 20 karakter (huruf besar & angka).
-- Tautan tetap haramainlife.com/agen/KODE.
--
-- Langkah 0 (cek, aman, tidak mengubah apa pun) sebaiknya dijalankan dulu:
--   select code, name, active from public.roaming_agents where code !~ '^[A-Z0-9]{5,20}$';
-- Bila ada hasilnya, kode itu harus diganti dulu. Migrasi ini berhenti sendiri tanpa mengubah apa pun.

begin;

-- 1. Pengaman: hentikan bila masih ada agen dengan kode di luar 5–20 karakter
do $$
declare
  bad text;
begin
  select string_agg(code, ', ' order by code) into bad
    from public.roaming_agents
   where code !~ '^[A-Z0-9]{5,20}$';
  if bad is not null then
    raise exception 'Belum diubah apa pun. Kode agen ini kurang dari 5 karakter: %. Ganti dulu kodenya, lalu jalankan lagi.', bad;
  end if;
end;
$$;

-- 2. Batas di tabel
alter table public.roaming_agents drop constraint if exists roaming_agents_code_check;
alter table public.roaming_agents add constraint roaming_agents_code_check check (code ~ '^[A-Z0-9]{5,20}$');

-- Kode usulan pendaftar yang terlalu pendek dikosongkan (admin tetap memilih kode saat menyetujui)
update public.agent_applications set wanted_code = null
 where wanted_code is not null and wanted_code !~ '^[A-Z0-9]{5,20}$';
alter table public.agent_applications drop constraint if exists agent_applications_wanted_code_check;
alter table public.agent_applications add constraint agent_applications_wanted_code_check
  check (wanted_code is null or wanted_code ~ '^[A-Z0-9]{5,20}$');

-- 3. Kirim pendaftaran: kode yang diinginkan (opsional) 5–20 karakter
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
  if nullif(upper(btrim(coalesce(p_wanted_code, ''))), '') !~ '^[A-Z0-9]{5,20}$' then
    raise exception 'Kode agen 5–20 huruf/angka, tanpa spasi.' using errcode = 'P0001';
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

-- 4. Admin: setujui (kode 5–20 karakter) atau tolak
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

  if c !~ '^[A-Z0-9]{5,20}$' then
    raise exception 'Kode agen 5–20 huruf/angka, tanpa spasi.' using errcode = 'P0001';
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

notify pgrst, 'reload schema';

commit;
