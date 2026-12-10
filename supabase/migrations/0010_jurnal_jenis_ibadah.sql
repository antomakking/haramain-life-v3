-- =====================================================================
-- 0010 — Jurnal Ibadah: jenis ibadah lengkap di Tanah Suci + rincian
-- Menambah kolom `detail` (mis. jenis thawaf / jenis haji / waktu shalat)
-- dan memperluas daftar `kind`. Data lama tetap sah (termasuk 'sai').
-- =====================================================================

alter table public.journal_entries
  add column if not exists detail text check (detail is null or char_length(detail) <= 40);

alter table public.journal_entries drop constraint if exists journal_entries_kind_check;
alter table public.journal_entries add constraint journal_entries_kind_check check (kind in (
  -- manasik
  'umrah', 'haji', 'tawaf', 'sai',
  -- shalat
  'jamaah', 'sunnah', 'raudhah', 'quba',
  -- amalan lain
  'quran', 'dzikir', 'dua', 'zamzam', 'itikaf', 'puasa', 'sedekah', 'kajian', 'ziarah', 'other'
));
