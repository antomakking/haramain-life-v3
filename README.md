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

Database memakai Supabase. Langkah penyiapan (SQL, URL, email, Google, admin) ada di [`docs/SUPABASE.md`](docs/SUPABASE.md).

## Struktur

```
index.html                 Kerangka halaman (SEO, PWA, Google Analytics)
server.js                  Server Express untuk folder dist/ (dengan fallback SPA)
vercel.json                Aturan rute untuk deploy di Vercel
src/
  main.tsx                 Titik masuk: router, bahasa, state, PWA
  App.tsx                  Daftar rute halaman
  i18n.tsx                 Teks antarmuka Indonesia & Inggris
  translations.ts          Data estimasi manasik & kepadatan per jam (dwibahasa)
  state/AppState.tsx       Kota pilihan, keranjang, pengingat adzan (tersimpan di perangkat)
  lib/prayer.ts            Waktu shalat Umm Al-Qura (pustaka adhan)
  lib/manasik.ts           Rumus estimasi waktu manasik
  lib/crowd.ts             Perkiraan kepadatan saat ini
  lib/pwa.ts               Service worker & tombol pasang aplikasi
  lib/supabase.ts          Klien Supabase (URL & publishable key)
  lib/analytics.ts         Pencatatan pengunjung anonim
  lib/journal.ts           Data Jurnal Ibadah
  state/Auth.tsx           Sesi login, daftar, lupa sandi
  data/portal/*.json       Data dari portal v2: siaran, imam, muadzin, khatib Jumat, profil ulama, peta
  data/products.ts         Katalog Store sementara
  components/              Kerangka aplikasi, navigasi bawah, header, peta Leaflet, gerbang login
  pages/                   Halaman aplikasi (13 sesuai mockup + cuaca, audio, doa, roaming)
  data/dhikr.ts, audio.ts  Teks doa & wirid, daftar audio
  lib/weather.ts           Cuaca Open-Meteo & saran panas
public/                    Logo, ikon PWA, favicon, sitemap
supabase/migrations/       Skema database & aturan keamanan
docs/SUPABASE.md           Panduan penyiapan Supabase
```

| Rute | Halaman |
|---|---|
| `/` | Beranda |
| `/live/makkah`, `/live/madinah` | Siaran langsung YouTube (+ khutbah Jumat pada hari Jumat) |
| `/jadwal-shalat` | Jadwal shalat & pengingat adzan |
| `/imam` | Imam & muadzin + profil ulama |
| `/estimasi` | Estimasi manasik umroh |
| `/peta` | Peta Haramain (gerbang & layanan) |
| `/tren` | Tren keramaian mingguan |
| `/cuaca` | Prakiraan cuaca (Open-Meteo) + saran ibadah |
| `/audio-adzan` | Audio adzan Haramain, talbiyah, tilawah |
| `/doa` | Doa & wirid + tasbih digital |
| `/roaming` | Info paket roaming (pulsa.haramainlife.com) |
| `/belajar/haji`, `/belajar/umrah` | Panduan manasik langkah demi langkah, rukun & wajib, larangan ihram, progres belajar |
| `/berita`, `/berita/:id` | Berita dari admin + berita otomatis hanya dari SPA (kantor berita resmi Saudi) & media dalam negeri Saudi (EN/AR, lewat `/api/news`) |
| `/fawaid` | Poster ringkasan kajian (unggahan admin), penampil layar penuh, bagikan & unduh |
| `/video-kajian` | Video pilihan admin + video terbaru kanal YouTube resmi (lewat `/api/videos`) |
| `/quran`, `/quran/hal/:page`, `/quran/tadarus` | Al-Qur'an Mushaf Madinah (604 hal.), penanda batas bacaan, terjemah Kemenag, rekap tadarus harian/pekanan/bulanan/tahunan + rata-rata |
| `/ziyarah`, `/ziyarah/:id` | Tempat ziyarah Makkah & Madinah: sejarah, keutamaan berdalil shahih, faidah, adab, peta & Google Maps |
| `/ziyarah/sejarah/:city`, `/ziyarah/sejarah/:city/:bab` | Sejarah Kota Makkah (7 bagian) & Madinah (6 bagian) dari Al-Qur'an, hadits shahih & kitab sirah |
| `/kajian` | Jadwal kajian Masjidil Haram & Masjid Nabawi (filter kota & hari, perkiraan jam, lokasi pintu) |
| `/jurnal`, `/riwayat` | Wajib login (aktif di tahap 2) |
| `/store` | Store buku digital & oleh-oleh |
| `/masuk` | Masuk / daftar |
| `/profil`, `/tentang`, `/privasi` | Profil & pengaturan |
| `/admin` | Dasbor admin (statistik & log) |

## Riwayat perubahan

### Nama terbaru langsung tampil saat dimuat ulang

- Akun yang pernah mengganti nama tidak lagi sempat menampilkan nama lama saat halaman dimuat ulang: nama terakhir diingat di perangkat (dihapus saat keluar), dan nama di data akun ikut diperbarui saat profil disimpan.

### Dasbor admin: paket roaming & peran admin

- Tab **Roaming → Atur harga & paket**: tambah paket baru (operator, kuota, masa aktif, harga), ubah kuota & masa aktif, tandai "Terbaik", dikelompokkan per operator. Paket tidak dihapus agar riwayat pesanan utuh.
- Peran **Super Admin** & **Admin**: Super Admin mengatur peran dan menu tiap admin di tab **Pengguna** (Statistik & log, Pengguna, Roaming, Store, Konten, Saran); tab dasbor dan aturan keamanan database mengikuti hak tersebut. SQL: `0013_peran_admin.sql` (admin lama otomatis jadi Super Admin).

### Sejarah Kota Makkah & Madinah

- `src/data/sejarahKota.ts`: Makkah 7 bagian (Ibrahim–Hajar–Ismail hingga masa kini), Madinah 6 bagian (Yatsrib hingga masa kini). Dalil Al-Qur'an & hadits shahih dengan nomor; peristiwa dari kitab sirah ditandai.
- Tombol "Sejarah Kota …" di halaman Tempat Ziyarah sesuai kota terpilih; halaman daftar bagian + halaman bacaan dengan navigasi sebelumnya/berikutnya.

### Fitur gratis vs wajib login

- Gratis tanpa login: Beranda, Live Makkah, Live Madinah, Jadwal Shalat, Berita, Cuaca (juga Store, Profil, Tentang, Privasi).
- Semua fitur lain dibungkus `RequireLogin` di `src/App.tsx` (rute bersarang) dan menampilkan ajakan masuk/daftar; label "LOGIN" di kartu beranda dihapus.

### Tempat Ziyarah

- `src/data/ziyarah.ts`: 11 tempat di Makkah & 9 di Madinah. Keutamaan hanya dari Al-Qur'an & hadits shahih/hasan (dengan rujukan); tempat tanpa dalil keutamaan khusus ditandai "nilai sejarah" beserta catatan dan adab (hal yang tidak ada tuntunannya).
- Halaman daftar dengan peta Leaflet per kota + halaman detail (sejarah, keutamaan & dalil, faidah, adab, peta, tombol Google Maps). Kartu di beranda.

### Al-Qur'an & Rekap Tadarus

- Pembaca Mushaf Madinah per halaman (teks Utsmani Hafs dari api.alquran.cloud, metadata halaman/juz/surah di `src/data/quranMeta.ts` dari paket quran-meta), terjemah Kemenag, geser kanan/kiri seperti mushaf, halaman tersimpan untuk luring.
- Ketuk ayat → tandai batas bacaan; bacaan sejak penanda sebelumnya otomatis tercatat (halaman pecahan & jumlah ayat), termasuk khatam lalu mulai lagi.
- `/quran/tadarus`: grafik & tabel harian/pekanan/bulanan/tahunan, rata-rata per hari/pekan/bulan/tahun, hari beruntun, setara khatam, catatan manual.
- Data di perangkat; bila masuk, disinkronkan ke tabel `quran_logs` & `quran_marks` (SQL `0006`).

### Berita, Fawaid & Video Kajian

- Menu baru **Video Kajian**, **Fawaid**, **Berita** (grid beranda kini 16 menu).
- Fungsi server Vercel Edge: `api/videos.ts` (feed RSS kanal YouTube resmi di `src/data/videoChannels.ts`, daftar putih) dan `api/news.ts` (Google News RSS yang dibatasi ke SPA & media dalam negeri Arab Saudi). Cache CDN 30 menit.
- Tabel `content_items` + bucket Storage `konten` (SQL `0005`), dikelola di dasbor admin tab **Konten**.

### Belajar Haji & Umrah

- Dua kartu baru di beranda: **Belajar Haji** dan **Belajar Umrah** (`/belajar/:jenis`), materi di `src/data/belajar.ts`.
- Tab Langkah (garis waktu, bacaan Arab + latin + arti, tombol "Tandai sudah paham" dengan progres tersimpan di perangkat), Rukun & Wajib, dan Larangan ihram.

### Fitur Kajian

- Menu baru **Jadwal Kajian** (`/kajian`): 8 kajian di Masjid Nabawi dan 8 di Masjidil Haram, data di `src/data/kajian.ts`.
- Filter kota dan hari (bawaan: hari ini menurut waktu Saudi), label Hari ini / Periodik / Musiman / Bahasa Indonesia, perkiraan jam dari waktu shalat, lokasi pintu, panduan praktis, dan penafian kalender akademik.

### Tahap 3b — data pengguna

- Formulir daftar meminta no. HP/WhatsApp & lokasi (kota); pengguna bisa mengubahnya di Profil → Data akun.
- Dasbor admin tab **Pengguna**: nama, email, no. HP (tautan WhatsApp), lokasi, tanggal daftar, terakhir masuk, status konfirmasi email, jumlah jurnal; cari; unduh CSV; kirim email reset kata sandi.
- SQL: `0003_hak_akses_data_api.sql` (hak akses Data API) & `0004_tahap3b_data_pengguna.sql`.

### Tahap 3 — dasbor admin

- Halaman `/admin` (khusus admin): ringkasan pengunjung, halaman dibuka, pengunjung baru, akun, pemakaian sebagai aplikasi; grafik harian & per jam; halaman terpopuler; aksi pengunjung; perangkat, OS, peramban, bahasa, kota, sumber kunjungan.
- Log kunjungan & aksi dengan "muat lebih banyak" dan unduh CSV.
- SQL: `supabase/migrations/0002_tahap3_dasbor_admin.sql`.

### Tahap 2 — database Supabase

- Pencatatan pengunjung anonim (tanpa IP): halaman yang dibuka, perangkat, bahasa, kota, dan aksi penting. Bisa dimatikan pengunjung di Profil.
- Pemberitahuan privasi saat kunjungan pertama dan kebijakan privasi lengkap.
- Masuk, daftar, lupa & atur ulang kata sandi, masuk dengan Google (setelah diaktifkan), keluar.
- Jurnal Ibadah (catat, ringkasan, hapus) dan Riwayat aktivitas untuk pengguna yang masuk.
- Skema & aturan keamanan di `supabase/migrations/`.

### Tahap 1 — tampilan baru

- Portal satu halaman `index.html` (±14.000 baris) diganti aplikasi React mobile-first sesuai mockup: 13 layar, navigasi bawah, dwibahasa ID/EN.
- Waktu shalat kini dihitung otomatis dengan metode Umm Al-Qura (sebelumnya angka tetap).
- Data imam, muadzin, khatib Jumat, profil ulama, peta gerbang, dan siaran YouTube dipindahkan dari portal lama ke `src/data/portal/`.
- Ikon aplikasi & favicon memakai logo Haramain Life.
- Fitur portal lama ikut dipindahkan: prakiraan cuaca, audio adzan, doa & wirid, info paket roaming.

### Migrasi dari v2

- Kode modul SPMI sekolah yang tidak terpakai (Audit Mutu, Rapor Pendidikan, ARKAS, TPM, PPEPP) dan dependensi Supabase dihapus.
- `App.tsx` dipecah menjadi beberapa hook, utilitas, data, dan komponen. Tampilan dan hasil perhitungan tetap sama.
