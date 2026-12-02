-- =====================================================================
-- Haramain Life · Saran pengembangan aplikasi
-- Pengunjung (tamu maupun pengguna masuk) mengirim saran dari halaman
-- Profil. Hanya admin yang bisa membaca, mengubah status, dan menghapus.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Tabel saran
create table if not exists public.saran (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid default auth.uid() references auth.users (id) on delete set null,
  name        text check (name is null or char_length(name) <= 100),
  contact     text check (contact is null or char_length(contact) <= 120),
  category    text not null default 'fitur' check (category in ('fitur', 'perbaikan', 'tampilan', 'konten', 'lainnya')),
  rating      smallint check (rating is null or rating between 1 and 5),
  message     text not null check (char_length(btrim(message)) between 10 and 2000),
  app_version text check (app_version is null or char_length(app_version) <= 30),
  device      text check (device is null or char_length(device) <= 200),
  status      text not null default 'baru' check (status in ('baru', 'dibaca', 'diproses', 'selesai')),
  admin_note  text check (admin_note is null or char_length(admin_note) <= 1000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists saran_status_idx on public.saran (status, created_at desc);
create index if not exists saran_user_idx on public.saran (user_id, created_at desc);

drop trigger if exists saran_touch on public.saran;
create trigger saran_touch before update on public.saran
  for each row execute function public.touch_updated_at();

-- 2. Batas kiriman (anti-spam): 5 saran per pengguna per hari,
--    dan 60 saran tamu per jam secara keseluruhan.
create or replace function public.saran_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.user_id is not null then
    if (select count(*) from public.saran
        where user_id = new.user_id and created_at > now() - interval '1 day') >= 5 then
      raise exception 'Batas saran harian tercapai (5 per hari).' using errcode = 'P0001';
    end if;
  else
    if (select count(*) from public.saran
        where user_id is null and created_at > now() - interval '1 hour') >= 60 then
      raise exception 'Terlalu banyak saran saat ini, coba lagi nanti.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists saran_rate on public.saran;
create trigger saran_rate before insert on public.saran
  for each row execute function public.saran_rate_limit();

-- 3. RLS
alter table public.saran enable row level security;

drop policy if exists "saran: kirim" on public.saran;
create policy "saran: kirim" on public.saran
  for insert to anon, authenticated
  with check (
    (user_id is null or user_id = (select auth.uid()))
    and status = 'baru'
    and admin_note is null
  );

drop policy if exists "saran: admin baca" on public.saran;
create policy "saran: admin baca" on public.saran
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "saran: admin ubah" on public.saran;
create policy "saran: admin ubah" on public.saran
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "saran: admin hapus" on public.saran;
create policy "saran: admin hapus" on public.saran
  for delete to authenticated
  using ((select public.is_admin()));

-- 4. Hak akses Data API
grant insert on public.saran to anon;
grant select, insert, update, delete on public.saran to authenticated;

notify pgrst, 'reload schema';
