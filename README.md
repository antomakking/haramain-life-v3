# Haramain Life v3

Portal terpadu Dua Tanah Suci: siaran langsung 24/7 Makkah & Madinah, waktu AST, jadwal shalat Umm Al-Qura, jadwal Imam & Muadzin, peta gerbang Masjidil Haram & Masjid Nabawi, serta kalkulator estimasi waktu manasik umroh. Aplikasi ini juga dapat dipasang sebagai PWA.

## Menjalankan

```bash
bun install        # atau: npm install
bun run dev        # server pengembangan di http://localhost:3000
bun run build      # build produksi ke folder dist/
node server.js     # menyajikan dist/ dengan header keamanan
```

Salin `.env.example` menjadi `.env` jika memerlukan variabel lingkungan.

## Struktur

```
index.html                 Portal utama (HTML + JavaScript)
server.js                  Server Express untuk folder dist/
src/
  main.tsx                 Titik masuk React
  App.tsx                  Tab widget: kalkulator manasik + tren mingguan
  translations.ts          Teks bahasa Indonesia & Inggris
  pwa.ts                   Utilitas PWA (pasang aplikasi, notifikasi pembaruan)
  hooks/useLanguage.ts     Sinkronisasi bahasa dengan portal
  lib/time.ts              Utilitas jam AST & format durasi
  lib/manasik.ts           Rumus estimasi waktu manasik
  data/weeklyTrend.ts      Data pola kepadatan mingguan
  components/estimator/    Kalkulator estimasi manasik umroh
  components/trend/        Grafik tren keramaian mingguan
public/                    Ikon, favicon, gambar, sitemap
```

## Perubahan dari v2

- Kode modul SPMI sekolah yang tidak terpakai (Audit Mutu, Rapor Pendidikan, ARKAS, TPM, PPEPP) dan dependensi Supabase dihapus.
- `App.tsx` dipecah menjadi beberapa hook, utilitas, data, dan komponen. Tampilan dan hasil perhitungan tetap sama.
