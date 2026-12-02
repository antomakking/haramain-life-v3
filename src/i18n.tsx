import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'id' | 'en';

const dict = {
  // Umum
  app_name: { id: 'Haramain Life', en: 'Haramain Life' },
  back: { id: 'Kembali', en: 'Back' },
  makkah: { id: 'Makkah', en: 'Makkah' },
  madinah: { id: 'Madinah', en: 'Madinah' },
  haram: { id: 'Masjidil Haram', en: 'Masjidil Haram' },
  nabawi: { id: 'Masjid Nabawi', en: "Prophet's Mosque" },
  choose_city: { id: 'Pilih kota', en: 'Choose city' },
  login: { id: 'Masuk', en: 'Sign in' },
  register: { id: 'Daftar', en: 'Sign up' },
  minutes_short: { id: 'mnt', en: 'min' },
  in_time: { id: 'lagi', en: 'left' },
  hour: { id: 'jam', en: 'h' },
  minute: { id: 'menit', en: 'min' },
  coming_soon: { id: 'Segera hadir', en: 'Coming soon' },
  see_all: { id: 'Lihat semua', en: 'See all' },
  estimate: { id: 'perkiraan', en: 'estimate' },

  // Navigasi
  nav_home: { id: 'Beranda', en: 'Home' },
  nav_store: { id: 'Store', en: 'Store' },
  nav_history: { id: 'Riwayat', en: 'History' },
  nav_profile: { id: 'Profil', en: 'Profile' },
  nav_live: { id: 'LIVE', en: 'LIVE' },
  nav_main: { id: 'Navigasi utama', en: 'Main navigation' },

  // Beranda
  greeting: { id: "Assalamu'alaikum, Tamu", en: "Assalamu'alaikum, Guest" },
  greeting_sub: { id: 'Masuk untuk membuka menu khusus', en: 'Sign in to unlock member features' },
  local_time: { id: 'Waktu {city} (AST)', en: '{city} time (AST)' },
  next_prayer: { id: 'Shalat berikutnya', en: 'Next prayer' },
  crowd_now: { id: 'Kepadatan {mosque} sekarang', en: '{mosque} crowd right now' },
  calc_umrah: { id: 'Hitung estimasi umroh', en: 'Estimate your umrah' },
  notifications: { id: 'Notifikasi', en: 'Notifications' },
  switch_lang: { id: 'Ganti bahasa', en: 'Switch language' },
  highlights: { id: 'Sorotan', en: 'Highlights' },
  hl_tips_badge: { id: 'TIPS', en: 'TIPS' },
  hl_tips_title: { id: 'Waktu emas thawaf: setelah Isya hingga sebelum Subuh', en: 'Golden time for tawaf: after Isha until before Fajr' },
  hl_tips_desc: { id: 'Mataf lebih lengang, udara lebih sejuk.', en: 'Quieter Mataf and cooler air.' },
  hl_live_badge: { id: 'LIVE 24/7', en: 'LIVE 24/7' },
  hl_live_title: { id: 'Siaran langsung dari Masjidil Haram', en: 'Live broadcast from Masjidil Haram' },
  hl_live_desc: { id: 'Tonton kapan saja.', en: 'Watch anytime.' },

  // Menu
  menu_live_makkah: { id: 'Live Makkah', en: 'Live Makkah' },
  menu_live_madinah: { id: 'Live Madinah', en: 'Live Madinah' },
  menu_prayer: { id: 'Jadwal Shalat', en: 'Prayer Times' },
  menu_imam: { id: 'Imam & Muadzin', en: 'Imams & Muadhins' },
  menu_estimator: { id: 'Estimasi Manasik', en: 'Umrah Estimator' },
  menu_map: { id: 'Peta Gerbang', en: 'Gate Map' },
  menu_trend: { id: 'Tren Keramaian', en: 'Crowd Trends' },
  menu_journal: { id: 'Jurnal Ibadah', en: 'Worship Journal' },
  badge_live: { id: 'LIVE', en: 'LIVE' },
  badge_new: { id: 'BARU', en: 'NEW' },
  badge_login: { id: 'LOGIN', en: 'LOGIN' },

  // Shalat
  fajr: { id: 'Subuh', en: 'Fajr' },
  sunrise: { id: 'Syuruq', en: 'Sunrise' },
  dhuhr: { id: 'Dzuhur', en: 'Dhuhr' },
  asr: { id: 'Ashar', en: 'Asr' },
  maghrib: { id: 'Maghrib', en: 'Maghrib' },
  isha: { id: 'Isya', en: 'Isha' },
  jumuah: { id: 'Jumat', en: "Jumu'ah" },
  prayer_title: { id: 'Jadwal Shalat', en: 'Prayer Times' },
  prayer_sub: { id: 'Kalender Umm Al-Qura · waktu AST', en: 'Umm Al-Qura calendar · AST' },
  next_label: { id: 'Berikutnya', en: 'Next' },
  reminder_for: { id: 'Pengingat {name}', en: '{name} reminder' },
  prayer_note: {
    id: 'Ketuk lonceng untuk pengingat adzan selama aplikasi terbuka. Waktu dihitung dengan metode Umm Al-Qura.',
    en: 'Tap the bell for an adhan reminder while the app is open. Times use the Umm Al-Qura method.',
  },
  notif_denied: { id: 'Izin notifikasi ditolak di peramban ini.', en: 'Notifications are blocked in this browser.' },
  notif_body: { id: 'Telah masuk waktu {name} di {city}.', en: "It's time for {name} in {city}." },

  // Live
  live_title: { id: 'Siaran Langsung', en: 'Live Broadcast' },
  live_sub: { id: '{mosque} · 24 jam', en: '{mosque} · 24 hours' },
  play_youtube: { id: 'Putar siaran YouTube', en: 'Play YouTube stream' },
  open_youtube: { id: 'Buka di YouTube', en: 'Open in YouTube' },
  other_source: { id: 'Sumber lain', en: 'Other source' },
  autoplay_muted: { id: 'Diputar otomatis tanpa suara. Ketuk ikon speaker di video untuk menyalakan suara.', en: 'Autoplaying muted. Tap the speaker icon in the video to turn on sound.' },
  live_unavailable: { id: 'Siaran sedang tidak bisa diputar di aplikasi. Coba sumber lain atau tonton langsung di YouTube.', en: 'The stream cannot be played in the app right now. Try another source or watch on YouTube.' },
  crowd: { id: 'Kepadatan', en: 'Crowd' },
  see_trend: { id: 'Lihat tren', en: 'See trends' },
  friday_only: { id: 'KHUSUS HARI JUMAT', en: 'FRIDAYS ONLY' },
  khutbah_title: { id: 'Khutbah Jumat + terjemahan', en: "Jumu'ah sermon + translation" },
  khutbah_when: { id: '{mosque} · menjelang Dzuhur', en: '{mosque} · before Dhuhr' },
  khatib: { id: 'Khatib', en: 'Khateeb' },
  choose_language: { id: 'Pilih bahasa terjemahan', en: 'Choose translation language' },
  live_translation: { id: 'TERJEMAHAN LANGSUNG · {lang}', en: 'LIVE TRANSLATION · {lang}' },
  translation_pending: {
    id: 'Terjemahan langsung akan tampil di sini saat khutbah berlangsung.',
    en: 'The live translation will appear here during the sermon.',
  },
  translation_source_soon: {
    id: 'Sumber terjemahan resmi sedang disiapkan.',
    en: 'Official translation source is being prepared.',
  },
  audio_soon: { id: 'Audio terjemahan · segera', en: 'Translation audio · soon' },
  bigger_text: { id: 'Perbesar teks', en: 'Larger text' },
  smaller_text: { id: 'Perkecil teks', en: 'Smaller text' },

  // Imam
  imam_title: { id: 'Imam & Muadzin', en: 'Imams & Muadhins' },
  imam_sub: { id: 'Jadwal bertugas hari ini', en: "Today's duty roster" },
  next_imam: { id: 'IMAM SHALAT BERIKUTNYA · {prayer}', en: 'NEXT PRAYER IMAM · {prayer}' },
  view_profile: { id: 'Lihat profil lengkap', en: 'View full profile' },
  today_schedule: { id: 'Jadwal hari ini', en: "Today's schedule" },
  imam_label: { id: 'Imam', en: 'Imam' },
  backup_imam: { id: 'Cadangan', en: 'Reserve' },
  muadzin_label: { id: 'Muadzin', en: 'Muadhin' },
  iqamah: { id: 'Iqamah', en: 'Iqamah' },
  imam_week: { id: 'Periode jadwal imam: {period}', en: 'Imam roster period: {period}' },
  muadzin_today: { id: 'Muadzin hari ini · {day}', en: "Today's muadhins · {day}" },
  fajr1: { id: 'Adzan 1 Subuh', en: '1st Fajr adhan' },
  fajr2: { id: 'Adzan 2 Subuh', en: '2nd Fajr adhan' },
  profile_birth: { id: 'Kelahiran', en: 'Born' },
  profile_degree: { id: 'Pendidikan tertinggi', en: 'Highest degree' },
  profile_education: { id: 'Riwayat pendidikan', en: 'Education' },
  profile_career: { id: 'Perjalanan tugas', en: 'Career' },
  profile_tilawah: { id: 'Karakter tilawah', en: 'Recitation style' },
  profile_missing: { id: 'Profil lengkap belum tersedia.', en: 'Full profile not available yet.' },
  close: { id: 'Tutup', en: 'Close' },

  // Estimasi
  est_title: { id: 'Estimasi Manasik Umroh', en: 'Umrah Rites Estimator' },
  est_sub: { id: "Thawaf, Sa'i & Tahallul · waktu AST", en: "Tawaf, Sa'i & Tahallul · AST" },
  est_start: { id: 'Mulai jam berapa?', en: 'What time will you start?' },
  est_now: { id: 'Sekarang', en: 'Now' },
  est_floor: { id: 'Lantai Thawaf', en: 'Tawaf floor' },
  est_sai: { id: "Cara Sa'i", en: "Sa'i mode" },
  est_tahallul: { id: 'Tahallul', en: 'Tahallul' },
  est_total: { id: 'PERKIRAAN TOTAL', en: 'ESTIMATED TOTAL' },
  est_begin: { id: 'Mulai {t}', en: 'Start {t}' },
  est_finish: { id: 'Selesai ~{t}', en: 'Finish ~{t}' },
  est_distance: { id: 'Jarak tempuh', en: 'Distance' },
  est_calories: { id: 'Kalori', en: 'Calories' },
  est_steps: { id: 'Tahapan', en: 'Steps' },
  est_copy: { id: 'Salin rencana manasik', en: 'Copy umrah plan' },
  est_copied: { id: 'Rencana tersalin', en: 'Plan copied' },

  // Peta
  map_title: { id: 'Peta Gerbang', en: 'Gate Map' },
  map_sub: { id: 'Pintu masuk, titik suci & layanan kesehatan', en: 'Gates, sacred spots & health services' },
  map_selected: { id: 'TITIK TERPILIH', en: 'SELECTED POINT' },
  map_directions: { id: 'Petunjuk arah', en: 'Directions' },
  map_all: { id: 'Semua', en: 'All' },
  map_gate: { id: 'Gerbang', en: 'Gates' },
  map_sacred: { id: 'Titik suci', en: 'Sacred' },
  map_health: { id: 'Kesehatan', en: 'Health' },
  map_list: { id: 'Daftar lokasi', en: 'Locations' },
  map_phone: { id: 'Telepon darurat', en: 'Emergency phone' },

  // Tren
  trend_title: { id: 'Tren Keramaian', en: 'Crowd Trends' },
  trend_sub: { id: 'Pola rata-rata kepadatan mingguan', en: 'Average weekly crowd pattern' },
  trend_per_day: { id: 'Rata-rata per hari', en: 'Average per day' },
  trend_per_prayer: { id: 'Per waktu shalat', en: 'By prayer time' },
  trend_quietest: { id: 'Hari paling lengang', en: 'Quietest day' },
  trend_busiest: { id: 'Puncak keramaian', en: 'Busiest day' },
  trend_plan: { id: 'Rencanakan waktu umroh', en: 'Plan your umrah time' },

  // Jurnal & gerbang login
  journal_title: { id: 'Jurnal Ibadah', en: 'Worship Journal' },
  journal_sub: { id: 'Catatan ibadah pribadi Anda', en: 'Your personal worship log' },
  gate_title_journal: { id: 'Masuk untuk membuka Jurnal', en: 'Sign in to open your Journal' },
  gate_desc_journal: { id: 'Jurnal tersimpan di akun Anda, jadi tetap aman walau ganti HP.', en: 'Your journal is saved to your account, safe even if you change phones.' },
  gate_title_history: { id: 'Masuk untuk melihat Riwayat', en: 'Sign in to view your History' },
  gate_desc_history: { id: 'Pesanan Store, buku digital, dan aktivitas Anda tersimpan di akun.', en: 'Your Store orders, e-books and activity are saved to your account.' },
  no_account: { id: 'Belum punya akun? Daftar gratis', en: "Don't have an account? Sign up free" },
  can_log: { id: 'Yang bisa Anda catat', en: 'What you can log' },
  jf_tawaf: { id: "Thawaf & Sa'i", en: "Tawaf & Sa'i" },
  jf_tawaf_d: { id: 'Hitung putaran dan simpan waktu selesai', en: 'Count laps and save finish time' },
  jf_quran: { id: 'Target tilawah', en: 'Quran reading goal' },
  jf_quran_d: { id: 'Pantau juz yang sudah dibaca selama di Tanah Suci', en: 'Track the juz you have read in the Holy Land' },
  jf_jamaah: { id: 'Shalat berjamaah', en: 'Congregational prayers' },
  jf_jamaah_d: { id: 'Tandai shalat di Masjidil Haram & Nabawi', en: "Mark prayers at Masjidil Haram & the Prophet's Mosque" },
  jf_dua: { id: 'Catatan doa', en: 'Dua notes' },
  jf_dua_d: { id: 'Simpan titipan doa keluarga & sahabat', en: 'Save dua requests from family & friends' },
  history_includes: { id: 'Yang tersimpan di Riwayat', en: 'What History keeps' },
  hi_orders: { id: 'Pesanan Store', en: 'Store orders' },
  hi_orders_d: { id: 'Status pembayaran & pengiriman', en: 'Payment & delivery status' },
  hi_books: { id: 'Buku Saya', en: 'My e-books' },
  hi_books_d: { id: 'Buku digital yang sudah dibeli', en: 'E-books you have bought' },
  hi_activity: { id: 'Aktivitas', en: 'Activity' },
  hi_activity_d: { id: 'Catatan jurnal & pengingat', en: 'Journal entries & reminders' },

  // Masuk
  login_title: { id: 'Masuk ke Haramain Life', en: 'Sign in to Haramain Life' },
  login_sub: { id: 'Buka Jurnal Ibadah, Riwayat, dan checkout Store.', en: 'Unlock the Journal, History and Store checkout.' },
  register_title: { id: 'Buat akun baru', en: 'Create an account' },
  register_sub: { id: 'Gratis. Simpan jurnal ibadah dan pesanan Anda di satu akun.', en: 'Free. Keep your journal and orders in one account.' },
  full_name: { id: 'Nama lengkap', en: 'Full name' },
  full_name_ph: { id: 'Nama Anda', en: 'Your name' },
  password: { id: 'Kata sandi', en: 'Password' },
  password_ph: { id: 'Minimal 8 karakter', en: 'At least 8 characters' },
  forgot: { id: 'Lupa kata sandi?', en: 'Forgot password?' },
  register_now: { id: 'Daftar sekarang', en: 'Sign up now' },
  or: { id: 'atau', en: 'or' },
  google: { id: 'Lanjutkan dengan Google', en: 'Continue with Google' },
  login_note: { id: 'Tanpa akun Anda tetap bisa memakai fitur umum.', en: 'You can still use the general features without an account.' },

  // Store
  store_title: { id: 'Haramain Store', en: 'Haramain Store' },
  cart: { id: 'Keranjang belanja', en: 'Shopping cart' },
  search_products: { id: 'Cari buku digital atau oleh-oleh', en: 'Search e-books or souvenirs' },
  search: { id: 'Cari produk', en: 'Search products' },
  cat_all: { id: 'Semua', en: 'All' },
  cat_ebook: { id: 'Buku Digital', en: 'E-books' },
  cat_gift: { id: 'Oleh-oleh', en: 'Souvenirs' },
  store_info: {
    id: 'Buku digital langsung bisa dibaca setelah pembayaran. Oleh-oleh dikirim ke alamat Anda.',
    en: 'E-books are available right after payment. Souvenirs are shipped to your address.',
  },
  all_products: { id: 'Semua produk', en: 'All products' },
  n_products: { id: '{n} produk', en: '{n} products' },
  add_cart: { id: '+ Keranjang', en: '+ Cart' },
  price_soon: { id: 'Harga segera', en: 'Price soon' },
  store_login_note: { id: 'Lihat-lihat produk bebas. Masuk diperlukan saat checkout.', en: 'Browse freely. Sign in is required at checkout.' },
  checkout: { id: 'Checkout ({n})', en: 'Checkout ({n})' },
  no_results: { id: 'Produk tidak ditemukan.', en: 'No products found.' },

  // Profil
  profile_title: { id: 'Profil', en: 'Profile' },
  guest: { id: 'Tamu', en: 'Guest' },
  not_signed_in: { id: 'Belum masuk', en: 'Not signed in' },
  settings: { id: 'PENGATURAN', en: 'SETTINGS' },
  about_section: { id: 'TENTANG', en: 'ABOUT' },
  language: { id: 'Bahasa', en: 'Language' },
  default_city: { id: 'Kota utama', en: 'Default city' },
  adhan_notif: { id: 'Notifikasi adzan', en: 'Adhan notifications' },
  about: { id: 'Tentang Haramain Life', en: 'About Haramain Life' },
  privacy: { id: 'Kebijakan privasi', en: 'Privacy policy' },
  install_app: { id: 'Pasang aplikasi di HP', en: 'Install the app' },
  installed: { id: 'Aplikasi sudah terpasang', en: 'App already installed' },
  install_ios: {
    id: 'Di iPhone: ketuk tombol Bagikan di Safari, lalu pilih "Tambah ke Layar Utama".',
    en: 'On iPhone: tap Share in Safari, then "Add to Home Screen".',
  },
  install_unsupported: { id: 'Gunakan menu peramban: "Tambahkan ke layar utama".', en: 'Use your browser menu: "Add to Home screen".' },
  version: { id: 'Haramain Life versi {v}', en: 'Haramain Life version {v}' },
  indonesian: { id: 'Indonesia', en: 'Indonesian' },
  english: { id: 'English', en: 'English' },

  // Menu tambahan
  menu_weather: { id: 'Cuaca', en: 'Weather' },
  menu_audio: { id: 'Audio Adzan', en: 'Adhan Audio' },
  menu_dua: { id: 'Doa & Wirid', en: 'Duas & Dhikr' },
  menu_roaming: { id: 'Paket Roaming', en: 'Roaming Data' },
  menu_kajian: { id: 'Jadwal Kajian', en: 'Lessons' },

  // Kajian
  kajian_title: { id: 'Jadwal Kajian', en: 'Lesson Schedule' },
  kajian_sub: { id: 'Majelis ilmu di Masjidil Haram & Masjid Nabawi', en: 'Study circles at the Two Holy Mosques' },
  kajian_choose_day: { id: 'Pilih hari', en: 'Choose day' },
  kajian_all_days: { id: 'Semua', en: 'All' },
  kajian_count: { id: '{n} kajian', en: '{n} lessons' },
  kajian_empty: { id: 'Tidak ada kajian terjadwal di hari ini.', en: 'No lessons scheduled on this day.' },
  kajian_after: { id: "Ba'da {prayers}", en: 'After {prayers}' },
  kajian_approx: { id: 'Perkiraan mulai: {times}', en: 'Approx. start: {times}' },
  kajian_indonesian: { id: 'BAHASA INDONESIA', en: 'INDONESIAN' },
  kajian_periodic: { id: 'PERIODIK', en: 'PERIODIC' },
  kajian_seasonal: { id: 'MUSIMAN', en: 'SEASONAL' },
  kajian_tips: { id: 'Panduan praktis', en: 'Practical tips' },
  kajian_watch_live: { id: 'Tonton live', en: 'Watch live' },
  kajian_gate_map: { id: 'Peta gerbang', en: 'Gate map' },
  kajian_official: { id: 'Jadwal resmi', en: 'Official schedule' },
  kajian_disclaimer: {
    id: 'Jadwal mengikuti kalender akademik Saudi (libur pertengahan Ramadhan s.d. Syawal, musim haji, dan antarsemester) dan dapat berubah sesuai agenda resmi Presidensi Urusan Agama Dua Masjid Suci. Jam adalah perkiraan dari waktu shalat.',
    en: 'Schedules follow the Saudi academic calendar (breaks from mid-Ramadan to Shawwal, Hajj season and between terms) and may change per the official agenda of the Presidency of Religious Affairs. Times are estimated from prayer times.',
  },
  // Berita, Fawaid, Video
  menu_news: { id: 'Berita', en: 'News' },
  menu_fawaid: { id: 'Fawaid', en: 'Fawaid' },
  menu_video: { id: 'Video Kajian', en: 'Lesson Videos' },
  news_title: { id: 'Berita Haramain', en: 'Haramain News' },
  news_sub: { id: 'Kabar terbaru Makkah & Madinah', en: 'Latest from Makkah & Madinah' },
  news_ours: { id: 'Dari Haramain Life', en: 'From Haramain Life' },
  news_media: { id: 'Berita resmi & pers Arab Saudi', en: 'Official & Saudi press news' },
  news_media_note: {
    id: 'Hanya dari Saudi Press Agency (SPA, kantor berita resmi Kerajaan) dan media dalam negeri Arab Saudi: Arab News, Saudi Gazette, Sabq, Okaz, Al-Madina, Al-Riyadh, Al-Watan, Al-Mowaten. Dikumpulkan otomatis lewat Google News; isi berita milik masing-masing media.',
    en: 'Only from the Saudi Press Agency (SPA, the Kingdom’s official news agency) and Saudi domestic media: Arab News, Saudi Gazette, Sabq, Okaz, Al-Madina, Al-Riyadh, Al-Watan, Al-Mowaten. Collected automatically via Google News; articles belong to their publishers.',
  },
  news_lang: { id: 'Bahasa berita', en: 'News language' },
  news_official: { id: 'RESMI', en: 'OFFICIAL' },
  news_translation: { id: 'TERJEMAHAN OTOMATIS', en: 'AUTO TRANSLATION' },
  news_translation_note: { id: 'Terjemahan dibuat otomatis oleh mesin dan bisa kurang tepat; rujukan utama tetap teks aslinya.', en: 'Translations are machine-generated and may be imprecise; the original text is authoritative.' },
  news_source: { id: 'Baca di sumber', en: 'Read at source' },
  news_not_found: { id: 'Berita tidak ditemukan.', en: 'News item not found.' },
  news_back: { id: 'Kembali ke berita', en: 'Back to news' },
  content_error: { id: 'Konten belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Could not load content. Check your connection and try again.' },
  draft: { id: 'DRAF', en: 'DRAFT' },
  fawaid_title: { id: 'Fawaid Kajian', en: 'Lesson Fawaid' },
  fawaid_sub: { id: 'Poster ringkasan kajian di Haramain', en: 'Summary posters of Haramain lessons' },
  fawaid_empty: { id: 'Belum ada poster fawaid', en: 'No fawaid posters yet' },
  fawaid_empty_sub: { id: 'Poster ringkasan kajian akan tampil di sini.', en: 'Lesson summary posters will appear here.' },
  share: { id: 'Bagikan', en: 'Share' },
  download: { id: 'Unduh', en: 'Download' },
  copied: { id: 'Tautan disalin', en: 'Link copied' },
  video_title: { id: 'Video Kajian', en: 'Lesson Videos' },
  video_sub: { id: 'Dari kanal YouTube resmi Haramain', en: 'From official Haramain YouTube channels' },
  video_category: { id: 'Kategori video', en: 'Video category' },
  video_picks: { id: 'Pilihan', en: 'Picks' },
  video_pick_badge: { id: 'PILIHAN', en: 'PICK' },
  video_latest: { id: 'Video terbaru', en: 'Latest videos' },
  video_channels: { id: 'Kanal resmi', en: 'Official channels' },
  video_error: { id: 'Video belum bisa dimuat. Buka kanal resmi di bawah atau coba lagi.', en: 'Videos could not be loaded. Open the official channels below or try again.' },
  video_live_tip: { id: 'Tips: buka tab Live di kanal Masjidil Haram & Masjid Nabawi untuk kajian yang sedang berlangsung.', en: 'Tip: open the Live tab on the Haram & Nabawi channels for lessons happening now.' },

  // Belajar Haji & Umrah
  learn_hajj: { id: 'Belajar Haji', en: 'Learn Hajj' },
  learn_hajj_desc: { id: 'Panduan lengkap ibadah haji', en: 'Complete hajj guide' },
  learn_umrah: { id: 'Belajar Umrah', en: 'Learn Umrah' },
  learn_umrah_desc: { id: 'Panduan lengkap ibadah umrah', en: 'Complete umrah guide' },
  learn_open: { id: 'Buka', en: 'Open' },
  belajar_sub: { id: 'Tata cara langkah demi langkah', en: 'Step-by-step guide' },
  belajar_progress: { id: 'Progres belajar', en: 'Learning progress' },
  belajar_sections: { id: 'Bagian panduan', en: 'Guide sections' },
  belajar_tab_steps: { id: 'Langkah', en: 'Steps' },
  belajar_tab_rukun: { id: 'Rukun & Wajib', en: 'Pillars' },
  belajar_tab_larangan: { id: 'Larangan', en: 'Prohibitions' },
  belajar_rukun: { id: 'RUKUN', en: 'PILLAR' },
  belajar_wajib: { id: 'WAJIB', en: 'OBLIGATORY' },
  belajar_sunnah: { id: 'SUNNAH', en: 'SUNNAH' },
  belajar_mark_done: { id: 'Tandai sudah paham', en: 'Mark as understood' },
  belajar_done: { id: 'Sudah paham', en: 'Understood' },
  belajar_complete: { id: 'Alhamdulillah, semua langkah sudah dipelajari. Semoga mabrur!', en: 'Alhamdulillah, all steps learned. May it be accepted!' },
  belajar_rukun_title: { id: 'Rukun {ibadah}', en: 'Pillars of {ibadah}' },
  belajar_rukun_desc: { id: 'Wajib dikerjakan; bila ditinggalkan ibadah tidak sah.', en: 'Must be done; missing one invalidates the rite.' },
  belajar_wajib_title: { id: 'Wajib {ibadah}', en: 'Obligations of {ibadah}' },
  belajar_wajib_desc: { id: 'Harus dikerjakan; bila ditinggalkan diganti dengan dam.', en: 'Required; if missed, a dam (sacrifice) is due.' },
  belajar_larangan_title: { id: 'Larangan selama ihram', en: 'Prohibitions during ihram' },
  day_sun: { id: 'Ahad', en: 'Sun' },
  day_mon: { id: 'Senin', en: 'Mon' },
  day_tue: { id: 'Selasa', en: 'Tue' },
  day_wed: { id: 'Rabu', en: 'Wed' },
  day_thu: { id: 'Kamis', en: 'Thu' },
  day_fri: { id: 'Jumat', en: 'Fri' },
  day_sat: { id: 'Sabtu', en: 'Sat' },

  // Cuaca
  weather_title: { id: 'Prakiraan Cuaca', en: 'Weather Forecast' },
  weather_sub: { id: 'Kondisi terkini & 5 hari ke depan', en: 'Current conditions & next 5 days' },
  weather_now: { id: 'Sekarang', en: 'Now' },
  feels_like: { id: 'Terasa', en: 'Feels like' },
  humidity: { id: 'Kelembapan', en: 'Humidity' },
  wind: { id: 'Angin', en: 'Wind' },
  kmh: { id: 'km/j', en: 'km/h' },
  worship_tips: { id: 'Saran beribadah', en: 'Worship tip' },
  forecast_5: { id: 'Prakiraan 5 hari', en: '5-day forecast' },
  today: { id: 'Hari ini', en: 'Today' },
  weather_source: { id: 'Sumber: Open-Meteo · diperbarui', en: 'Source: Open-Meteo · updated' },
  weather_error: { id: 'Data cuaca belum bisa dimuat. Periksa koneksi internet Anda.', en: 'Weather data could not be loaded. Check your internet connection.' },
  retry: { id: 'Coba lagi', en: 'Try again' },
  loading: { id: 'Memuat', en: 'Loading' },

  // Audio
  audio_title: { id: 'Audio Adzan', en: 'Adhan Audio' },
  audio_sub: { id: "Adzan Haramain, talbiyah & tilawah", en: 'Haramain adhan, talbiyah & recitation' },
  now_playing: { id: 'Sedang diputar', en: 'Now playing' },
  playlist: { id: 'Daftar putar', en: 'Playlist' },
  play: { id: 'Putar', en: 'Play' },
  pause: { id: 'Jeda', en: 'Pause' },
  next: { id: 'Berikutnya', en: 'Next' },
  previous: { id: 'Sebelumnya', en: 'Previous' },
  seek: { id: 'Posisi audio', en: 'Audio position' },
  audio_error: { id: 'Audio gagal diputar. Periksa koneksi lalu coba lagi.', en: 'Audio failed to play. Check your connection and try again.' },
  audio_note: { id: 'Audio diputar dari archive.org dan mp3quran.net, membutuhkan koneksi internet.', en: 'Audio streams from archive.org and mp3quran.net and needs an internet connection.' },

  // Doa & wirid
  dua_title: { id: 'Doa & Wirid', en: 'Duas & Dhikr' },
  dua_sub: { id: 'Dzikir ba\'da shalat, istighfar & doa masjid', en: 'Post-prayer dhikr, istighfar & mosque duas' },
  tab_wirid: { id: 'Wirid', en: 'Wirid' },
  tab_sayyidul: { id: 'Istighfar', en: 'Istighfar' },
  tab_masjid: { id: 'Masjid', en: 'Mosque' },
  tab_kursi: { id: 'Ayat Kursi', en: 'Al-Kursi' },
  meaning: { id: 'Artinya', en: 'Meaning' },
  tasbih_title: { id: '2. Tasbih, tahmid & takbir (33x)', en: '2. Tasbih, tahmid & takbir (33x)' },
  reset: { id: 'Ulangi', en: 'Reset' },
  adab_title: { id: 'Adab & sunnah masuk masjid suci', en: 'Etiquette for entering the holy mosques' },

  // Roaming
  roaming_title: { id: 'Paket Roaming & eSIM', en: 'Roaming & eSIM' },
  roaming_sub: { id: 'Tetap terhubung di Tanah Suci', en: 'Stay connected in the Holy Land' },
  rm_hero: { id: 'Kuota roaming Umrah & Haji, bebas khawatir di Tanah Suci', en: 'Hajj & Umrah roaming data, worry-free in the Holy Land' },
  rm_hero_d: {
    id: 'Tetap lancar video call keluarga, buka peta, dan transaksi m-Banking tanpa antre beli kartu lokal di bandara. Pesan lewat portal resmi pulsa.haramainlife.com.',
    en: 'Keep video calls, maps and m-Banking running without queuing for a local SIM at the airport. Order via the official portal pulsa.haramainlife.com.',
  },
  rm_cta: { id: 'Buka pulsa.haramainlife.com', en: 'Open pulsa.haramainlife.com' },
  rm_h1: { id: 'Aktif sebelum terbang', en: 'Active before you fly' },
  rm_h1_d: { id: 'Sistem injeksi otomatis', en: 'Automatic activation' },
  rm_h2: { id: 'Sinyal terkuat', en: 'Strongest coverage' },
  rm_h2_d: { id: 'Partner STC, Mobily & Zain', en: 'Partnering STC, Mobily & Zain' },
  rm_h3: { id: 'WhatsApp tetap aktif', en: 'Keep WhatsApp active' },
  rm_h3_d: { id: 'OTP m-Banking aman', en: 'Secure banking OTPs' },
  rm_h4: { id: 'Harga agen resmi', en: 'Official agent rates' },
  rm_h4_d: { id: 'Hemat hingga puluhan ribu', en: 'Save up to tens of thousands' },
  rm_services: { id: 'Layanan', en: 'Services' },
  rm_f1: { id: 'eSIM instan tanpa antre', en: 'Instant eSIM, no queues' },
  rm_f1_d: { id: 'Pindai kode QR di HP, langsung aktif tanpa ganti kartu fisik di bandara Jeddah/Madinah.', en: 'Scan a QR code on your phone and connect instantly, no physical SIM swap at Jeddah/Madinah airports.' },
  rm_f2: { id: 'Operator lokal Arab Saudi', en: 'Local Saudi operators' },
  rm_f2_d: { id: 'Paket data STC (Sawa), Mobily, Zain KSA, dan Salam Mobile dengan sinyal stabil di Masjidil Haram & Nabawi.', en: "Data packs for STC (Sawa), Mobily, Zain KSA and Salam Mobile with steady coverage at both Holy Mosques." },
  rm_f3: { id: 'Roaming operator Indonesia', en: 'Indonesian operator roaming' },
  rm_f3_d: { id: 'Paket roaming resmi Telkomsel, Indosat Ooredoo, XL Axiata, Tri, dan Smartfren tanpa ganti nomor.', en: 'Official roaming packs for Telkomsel, Indosat Ooredoo, XL Axiata, Tri and Smartfren, keep your number.' },
  rm_f4: { id: 'Bayar QRIS & bank 24 jam', en: '24/7 QRIS & bank payment' },
  rm_f4_d: { id: 'Pembayaran Rupiah via QRIS (BCA, Mandiri, BSI, GoPay, OVO, ShopeePay) atau transfer bank.', en: 'Pay in Rupiah via QRIS (all e-wallets & Indonesian mobile banking) or bank transfer.' },
  rm_operators: { id: 'Pilihan operator', en: 'Supported networks' },
  rm_op_saudi: { id: 'Arab Saudi (eSIM & kartu lokal)', en: 'Saudi Arabia (eSIM & local SIM)' },
  rm_op_id: { id: 'Indonesia (roaming)', en: 'Indonesia (roaming)' },
  rm_note: { id: 'Harga dan stok paket ditampilkan di portal pulsa.haramainlife.com.', en: 'Package prices and availability are shown on pulsa.haramainlife.com.' },

  // Tahap 2: akun, privasi, jurnal
  email: { id: 'Email', en: 'Email' },
  new_password: { id: 'Kata sandi baru', en: 'New password' },
  forgot_title: { id: 'Lupa kata sandi', en: 'Forgot password' },
  forgot_sub: { id: 'Kami kirim tautan untuk membuat kata sandi baru ke email Anda.', en: "We'll email you a link to set a new password." },
  newpass_title: { id: 'Buat kata sandi baru', en: 'Set a new password' },
  newpass_sub: { id: 'Masukkan kata sandi baru untuk akun Anda.', en: 'Enter a new password for your account.' },
  send_reset: { id: 'Kirim tautan', en: 'Send link' },
  save_password: { id: 'Simpan kata sandi', en: 'Save password' },
  back_to_login: { id: 'Kembali ke halaman masuk', en: 'Back to sign in' },
  ok_check_email: { id: 'Pendaftaran berhasil. Buka email Anda dan klik tautan konfirmasi, lalu masuk.', en: 'Sign-up successful. Open your email, click the confirmation link, then sign in.' },
  ok_reset_sent: { id: 'Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim. Periksa juga folder spam.', en: 'If the email is registered, a reset link has been sent. Check your spam folder too.' },
  ok_password_changed: { id: 'Kata sandi berhasil diganti.', en: 'Password changed.' },
  err_invalid_login: { id: 'Email atau kata sandi salah.', en: 'Incorrect email or password.' },
  err_email_taken: { id: 'Email ini sudah terdaftar. Silakan masuk.', en: 'This email is already registered. Please sign in.' },
  err_weak_password: { id: 'Kata sandi terlalu lemah. Gunakan minimal 8 karakter.', en: 'Password too weak. Use at least 8 characters.' },
  err_not_confirmed: { id: 'Email belum dikonfirmasi. Klik tautan di email Anda terlebih dahulu.', en: 'Email not confirmed yet. Click the link in your email first.' },
  err_rate_limit: { id: 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.', en: 'Too many attempts. Wait a few minutes and try again.' },
  err_network: { id: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.', en: 'Cannot reach the server. Check your internet connection.' },
  err_generic: { id: 'Terjadi kesalahan. Silakan coba lagi.', en: 'Something went wrong. Please try again.' },
  err_google_off: { id: 'Masuk dengan Google belum diaktifkan. Gunakan email untuk sementara.', en: 'Google sign-in is not enabled yet. Please use email for now.' },
  greeting_user: { id: "Assalamu'alaikum, {name}", en: "Assalamu'alaikum, {name}" },
  greeting_user_sub: { id: 'Semoga ibadah Anda dimudahkan', en: 'May your worship be made easy' },
  my_account: { id: 'Akun', en: 'Account' },
  sign_out: { id: 'Keluar', en: 'Sign out' },
  signed_in_as: { id: 'Masuk sebagai {email}', en: 'Signed in as {email}' },
  analytics_toggle: { id: 'Statistik anonim', en: 'Anonymous statistics' },
  analytics_hint: { id: 'Bantu kami memahami halaman yang paling dibutuhkan jamaah', en: 'Help us learn which pages pilgrims need most' },
  notice_text: {
    id: 'Haramain Life mencatat kunjungan secara anonim (tanpa nama, email, atau alamat IP) untuk statistik dan perbaikan aplikasi.',
    en: 'Haramain Life records visits anonymously (no name, email or IP address) for statistics and app improvements.',
  },
  notice_ok: { id: 'Mengerti', en: 'Got it' },
  notice_settings: { id: 'Pengaturan', en: 'Settings' },
  checkout_soon: { id: 'Pembayaran Store akan aktif pada tahap berikutnya.', en: 'Store payments will be enabled in a later stage.' },

  tab_orders: { id: 'Pesanan', en: 'Orders' },
  phone: { id: 'No. HP / WhatsApp', en: 'Phone / WhatsApp' },
  location: { id: 'Lokasi (kota/kabupaten)', en: 'Location (city)' },
  location_ph: { id: 'Misal: Makassar', en: 'E.g. Jakarta' },
  err_phone: { id: 'No. HP tidak valid. Gunakan 8–15 angka, misal 081234567890.', en: 'Invalid phone number. Use 8–15 digits, e.g. +6281234567890.' },
  account_data: { id: 'DATA AKUN', en: 'ACCOUNT DETAILS' },
  edit: { id: 'Ubah', en: 'Edit' },
  cancel: { id: 'Batal', en: 'Cancel' },
  saved: { id: 'Tersimpan', en: 'Saved' },
  not_filled: { id: 'Belum diisi', en: 'Not filled' },
  complete_profile: { id: 'Lengkapi no. HP dan lokasi Anda.', en: 'Please complete your phone number and location.' },
  admin_dashboard: { id: 'Dasbor admin', en: 'Admin dashboard' },
  journal_add: { id: 'Catat ibadah', en: 'Log worship' },
  journal_kind: { id: 'Jenis', en: 'Type' },
  jk_tawaf: { id: 'Thawaf', en: 'Tawaf' },
  jk_sai: { id: "Sa'i", en: "Sa'i" },
  jk_quran: { id: 'Tilawah', en: 'Quran' },
  jk_jamaah: { id: 'Shalat berjamaah', en: 'Congregational prayer' },
  jk_dua: { id: 'Catatan doa', en: 'Dua note' },
  jk_other: { id: 'Lainnya', en: 'Other' },
  ju_tawaf: { id: 'putaran', en: 'laps' },
  ju_sai: { id: 'putaran', en: 'laps' },
  ju_quran: { id: 'halaman', en: 'pages' },
  ju_jamaah: { id: 'kali', en: 'times' },
  journal_amount: { id: 'Jumlah', en: 'Amount' },
  journal_place: { id: 'Tempat', en: 'Place' },
  place_other: { id: 'Lainnya', en: 'Other' },
  journal_note: { id: 'Catatan', en: 'Note' },
  journal_note_ph: { id: 'Misal: titipan doa untuk keluarga', en: 'E.g. dua requests from family' },
  save: { id: 'Simpan', en: 'Save' },
  journal_empty: { id: 'Belum ada catatan. Mulai catat ibadah pertama Anda.', en: 'No entries yet. Log your first act of worship.' },
  journal_summary: { id: 'Ringkasan', en: 'Summary' },
  delete: { id: 'Hapus', en: 'Delete' },
  delete_confirm: { id: 'Hapus catatan ini?', en: 'Delete this entry?' },
  load_error: { id: 'Data belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Data could not be loaded. Check your connection and try again.' },
  history_orders_empty: { id: 'Belum ada pesanan. Pesanan Store akan muncul di sini.', en: 'No orders yet. Store orders will appear here.' },
  history_books_empty: { id: 'Belum ada buku digital yang dibeli.', en: 'No e-books purchased yet.' },
  history_activity_empty: { id: 'Belum ada aktivitas. Catatan Jurnal Ibadah akan muncul di sini.', en: 'No activity yet. Journal entries will appear here.' },

  // Tentang & privasi
  about_body: {
    id: 'Haramain Life adalah portal pendamping jamaah umroh dan haji: siaran langsung Makkah & Madinah, jadwal shalat Umm Al-Qura, jadwal imam & muadzin, peta gerbang, dan estimasi waktu manasik.',
    en: "Haramain Life is a companion for umrah and hajj pilgrims: live broadcasts from Makkah & Madinah, Umm Al-Qura prayer times, imam & muadhin rosters, gate maps and umrah time estimates.",
  },
  privacy_body: {
    id: 'Haramain Life menjaga data Anda seminimal mungkin.\n\n• Statistik anonim: kami mencatat halaman yang dibuka, waktu, jenis perangkat & peramban, bahasa, dan kota pilihan, dengan ID acak yang dibuat di perangkat Anda. Kami tidak mencatat nama, email, nomor HP, lokasi GPS, maupun alamat IP. Anda bisa mematikannya di Profil → Statistik anonim.\n\n• Akun (opsional): bila Anda mendaftar, kami menyimpan nama, email, no. HP, dan lokasi (kota) yang Anda isi sendiri, serta isi Jurnal Ibadah Anda. Data akun dapat dilihat pengelola Haramain Life untuk keperluan layanan (misalnya membantu atur ulang kata sandi atau menghubungi terkait pesanan). Hanya Anda yang bisa membaca isi jurnal Anda.\n\n• Pengaturan seperti bahasa, kota, keranjang, dan pengingat disimpan di perangkat Anda.\n\n• Data disimpan di Supabase. Kami tidak menjual data kepada pihak mana pun. Untuk menghapus akun dan seluruh datanya, hubungi pengelola Haramain Life.',
    en: 'Haramain Life keeps your data to a minimum.\n\n• Anonymous statistics: we record pages opened, time, device & browser type, language and chosen city, under a random ID created on your device. We do not record your name, email, phone number, GPS location or IP address. You can turn this off in Profile → Anonymous statistics.\n\n• Account (optional): if you sign up, we store the name, email, phone number and location (city) you provide, plus your Worship Journal entries. Account details are visible to the Haramain Life team for service purposes (e.g. helping reset a password or contacting you about an order). Only you can read your journal entries.\n\n• Settings such as language, city, cart and reminders are stored on your device.\n\n• Data is stored with Supabase. We never sell data to anyone. To delete your account and all its data, contact the Haramain Life team.',
  },
  not_found: { id: 'Halaman tidak ditemukan.', en: 'Page not found.' },
  go_home: { id: 'Ke beranda', en: 'Go home' },
} as const;

export type TKey = keyof typeof dict;

interface I18nValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function readLang(): Lang {
  try {
    const saved = localStorage.getItem('haramain_lang');
    if (saved === 'id' || saved === 'en') return saved;
  } catch {}
  return 'id';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('haramain_lang', l);
    } catch {}
  }, []);

  const t = useCallback(
    (key: TKey, vars?: Record<string, string | number>) => {
      let s: string = dict[key][lang];
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n harus dipakai di dalam I18nProvider');
  return ctx;
}

/** Ambil teks dwibahasa {id, en} dari data portal. */
export function pick(text: { id: string; en: string } | undefined, lang: Lang): string {
  if (!text) return '';
  return text[lang] || text.id;
}
