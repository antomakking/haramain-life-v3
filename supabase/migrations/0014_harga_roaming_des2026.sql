-- =====================================================================
-- Haramain Life · Daftar harga paket roaming baru (Desember 2026)
--
-- Menyamakan katalog roaming_packages dengan daftar harga "NEW PRICE":
--   Telkomsel 5 GB   : masa aktif 12 → 7 hari
--   Telkomsel 10 GB  : masa aktif 12 → 10 hari (Rp 300.000)
--   Telkomsel 15 GB  : paket BARU, 12 hari, Rp 340.000
--   Telkomsel 15 GB 20 hari Rp 490.000 → 17 GB
--   Telkomsel 23 GB 30 hari Rp 700.000 → 25 GB
--   Indosat, Tri, XL, by.U: angka sama dengan daftar lama (ditulis ulang
--   agar pasti cocok, dan diaktifkan bila sempat dinonaktifkan).
--
-- Hanya paket di daftar baru yang dijual. Paket lain (mis. Telkomsel 10 GB
-- 17 hari Rp 375.000) disembunyikan (active = false), tidak dihapus, jadi
-- bisa dijual lagi dari dasbor admin. Tanda "Terbaik" tidak diubah.
-- Pesanan lama tidak terpengaruh (pesanan menyimpan salinan harga).
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- Hasil di bagian akhir: semua paket, dengan kolom di_daftar_baru.
-- =====================================================================

-- 1. Paket yang ada di daftar baru (id lama dipakai agar riwayat tetap rapi)
insert into public.roaming_packages (id, operator, quota, days, price, sort, active) values
  ('tsel-1', 'Telkomsel', '1 GB',   1,  55000, 101, true),
  ('tsel-2', 'Telkomsel', '3 GB',   3, 100000, 102, true),
  ('tsel-3', 'Telkomsel', '5 GB',   7, 280000, 103, true),
  ('tsel-4', 'Telkomsel', '10 GB', 10, 300000, 104, true),
  ('tsel-6', 'Telkomsel', '20 GB', 17, 420000, 106, true),
  ('tsel-7', 'Telkomsel', '50 GB', 12, 395000, 107, true),
  ('tsel-8', 'Telkomsel', '17 GB', 20, 490000, 108, true),
  ('tsel-9', 'Telkomsel', '25 GB', 30, 700000, 109, true),
  ('isat-1', 'Indosat', '7 GB',  12, 255000, 201, true),
  ('isat-2', 'Indosat', '15 GB', 12, 350000, 202, true),
  ('isat-3', 'Indosat', '51 GB', 12, 410000, 203, true),
  ('isat-4', 'Indosat', '71 GB', 15, 510000, 204, true),
  ('tri-1', 'Tri', '7 GB',  12, 255000, 301, true),
  ('tri-2', 'Tri', '15 GB', 15, 350000, 302, true),
  ('tri-3', 'Tri', '20 GB', 30, 700000, 303, true),
  ('tri-4', 'Tri', '25 GB', 45, 800000, 304, true),
  ('tri-5', 'Tri', '51 GB', 12, 410000, 305, true),
  ('tri-6', 'Tri', '71 GB', 15, 510000, 306, true),
  ('xl-1', 'XL', '2 GB',  45, 180000, 401, true),
  ('xl-2', 'XL', '5 GB',  10, 285000, 402, true),
  ('xl-3', 'XL', '10 GB', 15, 365000, 403, true),
  ('xl-4', 'XL', '10 GB', 20, 385000, 404, true),
  ('xl-5', 'XL', '20 GB', 45, 635000, 405, true),
  ('xl-6', 'XL', '25 GB', 60, 775000, 406, true),
  ('byu-1', 'by.U', '5 GB',  12, 310000, 501, true),
  ('byu-2', 'by.U', '10 GB', 17, 425000, 502, true),
  ('byu-3', 'by.U', '15 GB', 20, 560000, 503, true),
  ('byu-4', 'by.U', '23 GB', 30, 800000, 504, true),
  ('byu-5', 'by.U', '30 GB', 45, 960000, 505, true)
on conflict (id) do update
  set operator = excluded.operator,
      quota    = excluded.quota,
      days     = excluded.days,
      price    = excluded.price,
      sort     = excluded.sort,
      active   = true;

-- 2. Paket baru Telkomsel 15 GB · 12 hari · Rp 340.000
--    Jika paket yang sama sudah ditambahkan lewat dasbor, paket itu yang diperbarui.
update public.roaming_packages
   set price = 340000, sort = 105, active = true
 where operator = 'Telkomsel' and quota = '15 GB' and days = 12;

insert into public.roaming_packages (id, operator, quota, days, price, sort, active)
select 'tsel-10', 'Telkomsel', '15 GB', 12, 340000, 105, true
 where not exists (
   select 1 from public.roaming_packages
    where operator = 'Telkomsel' and quota = '15 GB' and days = 12
 );

-- 3. Paket yang tidak ada di daftar baru: sembunyikan (tidak dihapus)
update public.roaming_packages set sort = 110 where id = 'tsel-5';
update public.roaming_packages
   set active = false
 where active
   and (operator, quota, days, price) not in (
     ('Telkomsel','1 GB',1,55000), ('Telkomsel','3 GB',3,100000), ('Telkomsel','5 GB',7,280000),
     ('Telkomsel','10 GB',10,300000), ('Telkomsel','15 GB',12,340000), ('Telkomsel','20 GB',17,420000),
     ('Telkomsel','50 GB',12,395000), ('Telkomsel','17 GB',20,490000), ('Telkomsel','25 GB',30,700000),
     ('Indosat','7 GB',12,255000), ('Indosat','15 GB',12,350000), ('Indosat','51 GB',12,410000), ('Indosat','71 GB',15,510000),
     ('Tri','7 GB',12,255000), ('Tri','15 GB',15,350000), ('Tri','20 GB',30,700000),
     ('Tri','25 GB',45,800000), ('Tri','51 GB',12,410000), ('Tri','71 GB',15,510000),
     ('XL','2 GB',45,180000), ('XL','5 GB',10,285000), ('XL','10 GB',15,365000),
     ('XL','10 GB',20,385000), ('XL','20 GB',45,635000), ('XL','25 GB',60,775000),
     ('by.U','5 GB',12,310000), ('by.U','10 GB',17,425000), ('by.U','15 GB',20,560000),
     ('by.U','23 GB',30,800000), ('by.U','30 GB',45,960000)
   );

-- 4. Hasil
select id, operator, quota, days, price, best_value, active,
       (operator, quota, days, price) in (
         ('Telkomsel','1 GB',1,55000), ('Telkomsel','3 GB',3,100000), ('Telkomsel','5 GB',7,280000),
         ('Telkomsel','10 GB',10,300000), ('Telkomsel','15 GB',12,340000), ('Telkomsel','20 GB',17,420000),
         ('Telkomsel','50 GB',12,395000), ('Telkomsel','17 GB',20,490000), ('Telkomsel','25 GB',30,700000),
         ('Indosat','7 GB',12,255000), ('Indosat','15 GB',12,350000), ('Indosat','51 GB',12,410000), ('Indosat','71 GB',15,510000),
         ('Tri','7 GB',12,255000), ('Tri','15 GB',15,350000), ('Tri','20 GB',30,700000),
         ('Tri','25 GB',45,800000), ('Tri','51 GB',12,410000), ('Tri','71 GB',15,510000),
         ('XL','2 GB',45,180000), ('XL','5 GB',10,285000), ('XL','10 GB',15,365000),
         ('XL','10 GB',20,385000), ('XL','20 GB',45,635000), ('XL','25 GB',60,775000),
         ('by.U','5 GB',12,310000), ('by.U','10 GB',17,425000), ('by.U','15 GB',20,560000),
         ('by.U','23 GB',30,800000), ('by.U','30 GB',45,960000)
       ) as di_daftar_baru
  from public.roaming_packages
 order by sort;
