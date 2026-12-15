-- =====================================================================
-- 0019 — Progres Belajar Fusha A1–C2 tersimpan di akun
-- Menambah kunci 'belajar_fusha' ke daftar kunci yang boleh disimpan
-- di tabel user_progress (lihat 0011). Aman dijalankan ulang.
--
-- PENTING: jalankan SEBELUM perubahan aplikasi digabung. Aplikasi
-- mengirim semua progres yang tertunda dalam satu permintaan; tanpa
-- kunci ini, permintaan itu ditolak dan progres lain ikut tertahan.
-- =====================================================================

do $$
declare
  c record;
begin
  -- Hapus pemeriksaan kunci lama (nama bawaan Postgres: user_progress_key_check)
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.user_progress'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%key%'
      and pg_get_constraintdef(oid) not ilike '%pg_column_size%'
  loop
    execute format('alter table public.user_progress drop constraint %I', c.conname);
  end loop;
end
$$;

alter table public.user_progress
  add constraint user_progress_key_check
  check (key in ('belajar_haji', 'belajar_umrah', 'pendamping_haji', 'pendamping_umrah', 'baca_sirah', 'belajar_fusha'));
