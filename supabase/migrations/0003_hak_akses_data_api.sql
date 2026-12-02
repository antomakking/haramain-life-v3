-- =====================================================================
-- Haramain Life · Hak akses Data API
--
-- Proyek Supabase baru (sejak 30 Mei 2026) tidak lagi otomatis memberi
-- akses tabel ke peran anon/authenticated. Tanpa GRANT di bawah, aplikasi
-- tidak bisa membaca profil, status admin, maupun Jurnal Ibadah.
-- Row Level Security tetap berlaku: GRANT hanya membuka "pintu",
-- kebijakan RLS yang menentukan baris mana yang boleh dilihat.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Profil: pengguna membaca & mengubah profilnya sendiri (dibatasi RLS)
grant select, update on public.profiles to authenticated;

-- Admin: pengguna hanya bisa melihat apakah dirinya admin (dibatasi RLS)
grant select on public.admins to authenticated;

-- Jurnal Ibadah: milik sendiri saja (dibatasi RLS)
grant select, insert, update, delete on public.journal_entries to authenticated;

-- Log pengunjung: hanya admin yang lolos RLS. Penulisan tetap lewat fungsi track_*.
grant select on public.visitors, public.page_views, public.events, public.daily_stats to authenticated;

-- Fungsi yang dipakai aturan RLS & aplikasi
grant execute on function public.is_admin() to authenticated;
grant execute on function public.track_page_view(uuid, text, text, text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.track_event(uuid, text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_dashboard(integer) to authenticated;

-- Beri tahu Data API agar membaca ulang hak akses
notify pgrst, 'reload schema';
