-- =====================================================================
-- Haramain Life · Al-Qur'an: penanda batas bacaan & catatan tadarus
-- Data milik masing-masing pengguna (RLS). Tanpa login, aplikasi
-- menyimpan di perangkat lalu menyalinnya ke sini saat pengguna masuk.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Catatan tadarus (satu baris per sesi bacaan)
create table if not exists public.quran_logs (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  read_on     date not null,
  from_ayah   int check (from_ayah is null or from_ayah between 1 and 6236),
  to_ayah     int check (to_ayah is null or to_ayah between 1 and 6236),
  ayahs       int check (ayahs is null or ayahs between 0 and 6236),
  pages       numeric(6, 2) not null check (pages > 0 and pages <= 604),
  source      text not null default 'mark' check (source in ('mark', 'manual')),
  created_at  timestamptz not null default now()
);
create index if not exists quran_logs_user_idx on public.quran_logs (user_id, read_on desc);

-- 2. Penanda batas bacaan terakhir (satu per pengguna)
create table if not exists public.quran_marks (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  ayah       int not null check (ayah between 1 and 6236),
  updated_at timestamptz not null default now()
);

-- 3. RLS: hanya pemilik
alter table public.quran_logs enable row level security;
alter table public.quran_marks enable row level security;

drop policy if exists "tadarus: milik sendiri" on public.quran_logs;
create policy "tadarus: milik sendiri" on public.quran_logs
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "penanda: milik sendiri" on public.quran_marks;
create policy "penanda: milik sendiri" on public.quran_marks
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 4. Hak akses Data API
grant select, insert, update, delete on public.quran_logs to authenticated;
grant select, insert, update, delete on public.quran_marks to authenticated;

notify pgrst, 'reload schema';
