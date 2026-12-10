-- =====================================================================
-- 0011 — Progres pengguna tersimpan di akun
-- Progres Belajar Haji/Umrah, Pendamping Haji/Umrah, dan baca Sirah
-- disimpan per akun agar tidak tercampur antar-pengguna di satu HP
-- dan tetap ada saat berganti perangkat.
-- =====================================================================

create table if not exists public.user_progress (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key        text not null check (key in ('belajar_haji', 'belajar_umrah', 'pendamping_haji', 'pendamping_umrah', 'baca_sirah')),
  value      jsonb not null check (pg_column_size(value) <= 32768),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_progress enable row level security;

drop policy if exists "progres: milik sendiri" on public.user_progress;
create policy "progres: milik sendiri" on public.user_progress
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.user_progress to authenticated;
