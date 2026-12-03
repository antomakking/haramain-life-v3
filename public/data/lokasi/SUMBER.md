# Data wilayah untuk formulir lokasi

- `n/ID.json` — 38 provinsi & 514 kabupaten/kota Indonesia sesuai **Kepmendagri No. 300.2.2-2430 Tahun 2025**
  (kode wilayah Kemendagri yang juga dipakai Dukcapil), diambil dari https://github.com/cahyadsn/wilayah (MIT).
- `n/SA.json` — dikurasi manual: 13 wilayah (mintaqah) Arab Saudi beserta kota/muhafazah utamanya.
- `countries.json` & `n/<ISO>.json` (selain ID & SA) — negara, provinsi/negara bagian, dan kota dari basis data
  countries-states-cities (dr5hn, ODbL) melalui paket npm `country-state-city` 3.2.1.

Format `n/<ISO>.json`: `[[nama_provinsi, [nama_kota, ...]], ...]`.
Buat ulang dengan `python3 scripts/build_lokasi.py . <wilayah.sql> <folder assets country-state-city>`.
