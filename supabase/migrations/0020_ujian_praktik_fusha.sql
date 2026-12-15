-- =====================================================================
-- 0020 — Ujian praktik Belajar Fusha (dinilai penguji admin)
-- Standar kelulusan jenjang A1–C2:
--   1. Ujian tertulis di aplikasi: total ≥ 75, istima'/qira'ah/kitabah ≥ 60.
--   2. Ujian praktik terpadu: esai sesuai jenjang + wawancara lisan
--      10–15 menit. Penguji admin memberi nilai kalam (wawancara) dan
--      nilai esai; lulus bila keduanya ≥ 60.
-- Jenjang berikutnya baru terbuka setelah keduanya lulus.
--
-- Menambah menu admin baru 'fusha' (Ujian Fusha) yang bisa diberikan
-- Super Admin ke Admin.
--
-- PENTING: jalankan SEBELUM perubahan aplikasi digabung.
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Menu admin baru: 'fusha'
alter table public.admins drop constraint if exists admins_permissions_check;
alter table public.admins add constraint admins_permissions_check
  check (permissions <@ array['statistik', 'pengguna', 'roaming', 'store', 'konten', 'saran', 'fusha']::text[]);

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
  if not perms <@ array['statistik', 'pengguna', 'roaming', 'store', 'konten', 'saran', 'fusha']::text[] then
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

-- 2. Tabel pengajuan ujian praktik (satu baris per pengguna per jenjang)
create table if not exists public.fusha_ujian_praktik (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  level       text not null check (level in ('a1', 'a2', 'b1', 'b2', 'c1', 'c2')),
  nama        text check (nama is null or char_length(nama) <= 120),
  kontak      text not null check (char_length(btrim(kontak)) between 6 and 40),
  esai        text not null check (char_length(btrim(esai)) between 20 and 8000),
  skor_tulis  smallint check (skor_tulis is null or skor_tulis between 0 and 100),
  status      text not null default 'menunggu' check (status in ('menunggu', 'lulus', 'belum_lulus')),
  kalam       smallint check (kalam is null or kalam between 0 and 100),
  nilai_esai  smallint check (nilai_esai is null or nilai_esai between 0 and 100),
  catatan     text check (catatan is null or char_length(catatan) <= 1000),
  penguji     uuid references auth.users (id) on delete set null,
  dinilai_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, level)
);
create index if not exists fusha_ujian_praktik_status_idx on public.fusha_ujian_praktik (status, updated_at desc);

drop trigger if exists fusha_ujian_praktik_touch on public.fusha_ujian_praktik;
create trigger fusha_ujian_praktik_touch before update on public.fusha_ujian_praktik
  for each row execute function public.touch_updated_at();

-- 3. RLS: pengguna membaca miliknya; admin menu 'fusha' membaca semua.
--    Tulis hanya lewat fungsi di bawah (tidak ada kebijakan insert/update langsung).
alter table public.fusha_ujian_praktik enable row level security;

drop policy if exists "praktik fusha: baca milik sendiri" on public.fusha_ujian_praktik;
create policy "praktik fusha: baca milik sendiri" on public.fusha_ujian_praktik
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.admin_can('fusha')));

-- 4. Pengguna mengajukan (atau mengajukan ulang) ujian praktik.
--    Pengajuan ulang hanya bila belum lulus; nilai lama dikosongkan.
create or replace function public.fusha_ajukan_praktik(
  p_level text, p_esai text, p_kontak text, p_nama text default null, p_skor_tulis int default null
)
returns public.fusha_ujian_praktik
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  old public.fusha_ujian_praktik;
  row public.fusha_ujian_praktik;
begin
  if uid is null then
    raise exception 'Masuk dulu untuk mengajukan ujian praktik.' using errcode = '42501';
  end if;
  if p_level not in ('a1', 'a2', 'b1', 'b2', 'c1', 'c2') then
    raise exception 'Jenjang tidak dikenal.' using errcode = 'P0001';
  end if;
  select * into old from public.fusha_ujian_praktik where user_id = uid and level = p_level;
  if found and old.status = 'lulus' then
    raise exception 'Ujian praktik jenjang ini sudah lulus.' using errcode = 'P0001';
  end if;
  if found and old.status = 'menunggu' and old.updated_at > now() - interval '1 minute' then
    raise exception 'Tunggu sebentar sebelum mengirim ulang.' using errcode = 'P0001';
  end if;
  insert into public.fusha_ujian_praktik (user_id, level, nama, kontak, esai, skor_tulis)
  values (uid, p_level, nullif(btrim(coalesce(p_nama, '')), ''), btrim(p_kontak), btrim(p_esai),
          case when p_skor_tulis between 0 and 100 then p_skor_tulis end)
  on conflict (user_id, level) do update set
    nama = excluded.nama, kontak = excluded.kontak, esai = excluded.esai, skor_tulis = excluded.skor_tulis,
    status = 'menunggu', kalam = null, nilai_esai = null, catatan = null, penguji = null, dinilai_at = null
  returning * into row;
  return row;
end;
$$;
revoke all on function public.fusha_ajukan_praktik(text, text, text, text, int) from public, anon;
grant execute on function public.fusha_ajukan_praktik(text, text, text, text, int) to authenticated;

-- 5. Admin: daftar pengajuan (dengan email akun)
create or replace function public.admin_fusha_praktik(p_status text default null)
returns table (
  id uuid, user_id uuid, email text, level text, nama text, kontak text, esai text, skor_tulis smallint,
  status text, kalam smallint, nilai_esai smallint, catatan text, dinilai_at timestamptz,
  created_at timestamptz, updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('fusha') then
    raise exception 'Khusus admin Ujian Fusha.' using errcode = '42501';
  end if;
  return query
    select f.id, f.user_id, u.email::text, f.level, f.nama, f.kontak, f.esai, f.skor_tulis,
           f.status, f.kalam, f.nilai_esai, f.catatan, f.dinilai_at, f.created_at, f.updated_at
    from public.fusha_ujian_praktik f
    left join auth.users u on u.id = f.user_id
    where p_status is null or f.status = p_status
    order by (f.status = 'menunggu') desc, f.updated_at desc
    limit 300;
end;
$$;
revoke all on function public.admin_fusha_praktik(text) from public, anon;
grant execute on function public.admin_fusha_praktik(text) to authenticated;

-- 6. Admin: beri nilai. Lulus bila kalam ≥ 60 dan esai ≥ 60.
create or replace function public.admin_nilai_praktik(p_id uuid, p_kalam int, p_esai int, p_catatan text default null)
returns public.fusha_ujian_praktik
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.fusha_ujian_praktik;
begin
  if not public.admin_can('fusha') then
    raise exception 'Khusus admin Ujian Fusha.' using errcode = '42501';
  end if;
  if p_kalam is null or p_esai is null or p_kalam not between 0 and 100 or p_esai not between 0 and 100 then
    raise exception 'Nilai harus 0–100.' using errcode = 'P0001';
  end if;
  update public.fusha_ujian_praktik set
    kalam = p_kalam,
    nilai_esai = p_esai,
    status = case when p_kalam >= 60 and p_esai >= 60 then 'lulus' else 'belum_lulus' end,
    catatan = nullif(btrim(coalesce(p_catatan, '')), ''),
    penguji = auth.uid(),
    dinilai_at = now()
  where id = p_id
  returning * into row;
  if row.id is null then
    raise exception 'Pengajuan tidak ditemukan.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;
revoke all on function public.admin_nilai_praktik(uuid, int, int, text) from public, anon;
grant execute on function public.admin_nilai_praktik(uuid, int, int, text) to authenticated;

grant select on public.fusha_ujian_praktik to authenticated;
