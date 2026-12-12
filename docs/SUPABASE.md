# Menyiapkan Supabase untuk Haramain Life

Proyek: `https://taxbgzebftvrbxisjvpe.supabase.co`

## 1. Jalankan SQL (sekali)

1. Buka **Supabase Dashboard → SQL Editor → New query**.
2. Salin seluruh isi `supabase/migrations/0001_tahap2_pengunjung_auth_jurnal.sql`, tempel, lalu klik **Run**.
3. Pastikan muncul "Success. No rows returned". File ini aman dijalankan ulang.

Yang dibuat:

| Tabel | Isi | Siapa yang bisa membaca |
|---|---|---|
| `visitors` | Satu baris per perangkat pengunjung (ID acak, jenis perangkat, bahasa, kota) | Admin |
| `page_views` | Log setiap halaman yang dibuka | Admin |
| `events` | Aksi penting (putar live, putar audio, salin estimasi, tambah ke keranjang, dll.) | Admin |
| `profiles` | Nama pengguna terdaftar | Pemiliknya |
| `journal_entries` | Jurnal Ibadah | Pemiliknya |
| `admins` | Daftar akun admin | — |
| `daily_stats` (view) | Jumlah kunjungan & pengunjung per hari | Admin |

Alamat IP tidak disimpan. Pengunjung bisa mematikan statistik di **Profil → Statistik anonim**.

### 1b. Hak akses Data API (wajib untuk proyek baru)

Proyek Supabase yang dibuat sejak 30 Mei 2026 tidak otomatis membuka tabel ke aplikasi. Jalankan juga `supabase/migrations/0003_hak_akses_data_api.sql`. Tanpa file ini, status admin, profil, dan Jurnal Ibadah tidak terbaca walaupun datanya ada.

## 2. Atur alamat aplikasi (Authentication → URL Configuration)

- **Site URL**: alamat aplikasi setelah dipasang (mis. `https://haramainlife.com`). Selama belum deploy, isi `http://localhost:3000`.
- **Redirect URLs**: tambahkan
  - `http://localhost:3000/**`
  - domain resmi `https://haramainlife.com/**`

  Alamat lama `haramain-life-v3.vercel.app` dialihkan permanen (308) ke haramainlife.com, jadi tidak perlu dimasukkan.

Tanpa langkah ini, tautan konfirmasi email & lupa kata sandi akan mengarah ke alamat yang salah.

## 3. Email (Authentication → Emails)

- Konfirmasi email aktif secara bawaan: pengguna baru harus klik tautan di email sebelum bisa masuk.
- Layanan email bawaan Supabase dibatasi beberapa email per jam. Untuk peluncuran, sambungkan SMTP sendiri (mis. Gmail/Google Workspace, Brevo, atau Resend) di **Project Settings → Authentication → SMTP Settings**.
- Teks email bisa diterjemahkan ke Bahasa Indonesia di **Authentication → Email Templates**.

## 4. Masuk dengan Google (opsional)

1. Buat OAuth Client ID (jenis *Web application*) di Google Cloud Console.
2. Authorized redirect URI: `https://taxbgzebftvrbxisjvpe.supabase.co/auth/v1/callback`
3. Di Supabase **Authentication → Sign In / Providers → Google**, aktifkan lalu isi Client ID & Client Secret.

Sebelum diaktifkan, tombol "Lanjutkan dengan Google" menampilkan pesan bahwa fitur ini belum aktif.

## 5. Menjadikan akun Anda admin

Setelah mendaftar di aplikasi, jalankan di SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'EMAIL_ANDA@contoh.com';
```

Admin dapat membaca log kunjungan di halaman **/admin** (tautan "Dasbor admin" muncul di Profil).

## 7. Data pengguna (tahap 3b)

Jalankan `supabase/migrations/0004_tahap3b_data_pengguna.sql`. File ini menambah kolom **no. HP** dan **lokasi** di profil (diisi pengguna saat mendaftar atau di Profil) dan fungsi `admin_users` untuk tab **Pengguna** di dasbor admin (cari, unduh CSV, kirim email reset kata sandi).

## 6. Dasbor admin (tahap 3)

Jalankan juga `supabase/migrations/0002_tahap3_dasbor_admin.sql` di SQL Editor. File ini membuat fungsi `admin_dashboard` yang merangkum statistik (hanya bisa dipanggil admin).

## 8. Konten: Berita, Fawaid & Video

Jalankan `supabase/migrations/0005_konten_berita_fawaid_video.sql`. File ini membuat tabel `content_items` (berita, poster fawaid, video pilihan) dan bucket Storage publik **konten** (gambar JPG/PNG/WEBP maks. 5 MB). Pengunjung hanya bisa membaca konten yang terbit; hanya admin yang bisa menambah, mengubah, menghapus, dan mengunggah gambar. Kelola kontennya di dasbor admin → tab **Konten**.

Berita media dan daftar video kanal YouTube diambil otomatis oleh fungsi server Vercel (`api/news.ts`, `api/videos.ts`), tidak memerlukan kunci API.

## 9. Al-Qur'an: penanda & rekap tadarus

Jalankan `supabase/migrations/0006_quran_tadarus.sql`. File ini membuat tabel `quran_logs` (catatan tadarus) dan `quran_marks` (batas bacaan terakhir), masing-masing hanya bisa dibaca dan diubah pemiliknya. Tanpa SQL ini fitur tetap jalan, tetapi data hanya tersimpan di perangkat.

### Saran pengembangan

Jalankan `supabase/migrations/0007_saran_pengembangan.sql`. File ini membuat tabel `saran`. Siapa pun (tamu maupun pengguna masuk) bisa mengirim saran dari halaman Profil, tetapi hanya admin yang bisa membaca, mengubah status, dan menghapusnya (dasbor admin → tab **Saran**). Batas kiriman: 5 saran per pengguna per hari, dan 60 saran tamu per jam secara keseluruhan.

### Peran admin: Super Admin & Admin

Jalankan `supabase/migrations/0013_peran_admin.sql`. Admin yang sudah ada otomatis menjadi **Super Admin**, jadi tidak ada yang kehilangan akses.

- **Super Admin**: membuka semua menu dan mengatur admin lain di dasbor admin → tab **Pengguna** → **Atur peran admin**.
- **Admin**: hanya membuka menu yang dicentang Super Admin: Statistik & log, Pengguna, Roaming, Store, Konten, Saran. Batas ini juga dijaga aturan keamanan database, bukan hanya tampilan.
- Peran akun sendiri tidak bisa diubah dari dasbor, jadi selalu tersisa minimal satu Super Admin. Akun yang ditambahkan lewat SQL di bagian 5 menjadi Super Admin.

### Harga paket roaming Desember 2026

Jalankan `supabase/migrations/0014_harga_roaming_des2026.sql` untuk menyamakan katalog paket roaming dengan daftar harga baru (Telkomsel 5 GB jadi 7 hari, 10 GB jadi 10 hari, paket baru 15 GB 12 hari Rp 340.000, 17 GB 20 hari, 25 GB 30 hari). Paket yang tidak ada di daftar baru disembunyikan (`active = false`), tidak dihapus; tabel hasil di akhir menandainya dengan `di_daftar_baru = false`.

## Keamanan kunci

- **Publishable key** (`sb_publishable_…`) boleh ada di aplikasi.
- **Secret key** (`sb_secret_…`) memberi akses penuh tanpa aturan keamanan. Jangan dimasukkan ke aplikasi, repo, chat, atau tangkapan layar. Jika pernah tersebar, buat kunci baru dan cabut kunci lama di **Project Settings → API Keys**.
