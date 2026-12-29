# Bukti transfer ke Google Drive

Setiap bukti transfer baru (Roaming dan Store) disalin ke folder privat di Google Drive admin,
biasanya dalam satu menit. Berkas asli tetap di Supabase agar tombol bukti di Dasbor Admin dan
halaman pesanan pembeli tetap berfungsi. Bukti sebelum pemasangan tidak ikut disalin.

## Pasang (sekali)

1. Buka <https://script.google.com> dengan akun Google tujuan, pilih **Project baru**, hapus isinya,
   lalu tempel seluruh isi `docs/bukti-drive.gs` dan simpan.
2. Pilih fungsi `pasang`, tekan **Jalankan**, dan setujui izinnya. Log menampilkan tautan folder dan token.
3. Di Vercel → Settings → Environment Variables, tambahkan `BUKTI_DRIVE_TOKEN` (Production) berisi token itu,
   lalu **Redeploy**. `SUPABASE_SECRET_KEY` juga harus ada (sama dengan yang dipakai kabar WA).
4. Unggah satu bukti uji coba; berkasnya muncul di folder Drive.

Sebelum langkah 3 selesai, kolom **Eksekusi** di Apps Script menampilkan galat 503 atau 404. Itu wajar;
bukti yang masuk sejak langkah 2 tetap disalin setelahnya.

## Catatan

- Jangan bagikan folder Drive lewat tautan: isinya data pribadi jamaah. Token juga rahasia.
- Menghapus pesanan di Dasbor Admin tidak menghapus salinannya di Drive.
- Berhenti: hapus pemicu `salinBukti` di Apps Script → Pemicu.
