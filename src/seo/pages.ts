/**
 * Judul & deskripsi halaman untuk mesin pencari dan pratinjau tautan (WhatsApp, Facebook).
 *
 * Berkas ini sengaja ringan (tanpa React, tanpa data besar) karena dipakai di bundel utama
 * dan juga oleh plugin sitemap di vite.config.ts.
 *
 * Aturan isi: produk HANYA paket roaming operator Indonesia. Jangan menyebut eSIM.
 */

export const SITE_URL = 'https://haramainlife.com';
export const SITE_NAME = 'Haramain Life';
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

export interface PageMeta {
  title: string;
  description: string;
  /** Tidak untuk diindeks (halaman pribadi, transaksi, admin). */
  noindex?: boolean;
}

const HOME: PageMeta = {
  title: 'Haramain Life: Live Makkah 24 Jam, Jadwal Sholat & Panduan Umroh',
  description:
    'Pendamping jamaah umroh & haji: siaran langsung Makkah & Madinah 24 jam, jadwal sholat Masjidil Haram & Nabawi hari ini, imam & muadzin, peta pintu, doa, dan paket roaming.',
};

/** Nama bulan berjalan, mis. "Desember 2026" (dihitung saat build untuk prerender, saat dibuka di aplikasi). */
export function bulanIni(d = new Date()): string {
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' });
}

const CITY: Record<string, string> = { makkah: 'Makkah', madinah: 'Madinah', taif: 'Thaif' };

/** Halaman tetap (tanpa parameter). Urutan = urutan di sitemap. */
export const STATIC_PAGES: Record<string, PageMeta> = {
  '/': HOME,
  '/live/makkah': {
    title: 'Live Makkah Hari Ini 24 Jam: Siaran Langsung Masjidil Haram',
    description: 'Tonton siaran langsung Masjidil Haram dan Ka’bah 24 jam nonstop, lengkap dengan jadwal sholat Makkah hari ini.',
  },
  '/live/madinah': {
    title: 'Live Madinah Hari Ini 24 Jam: Siaran Langsung Masjid Nabawi',
    description: 'Tonton siaran langsung Masjid Nabawi Madinah 24 jam nonstop, lengkap dengan jadwal sholat Madinah hari ini.',
  },
  '/jadwal-shalat': {
    title: 'Jadwal Sholat Masjidil Haram & Masjid Nabawi Hari Ini (Umm Al-Qura)',
    description: 'Jadwal sholat Masjidil Haram (Makkah) dan Masjid Nabawi (Madinah) hari ini menurut kalender Umm Al-Qura, dengan hitung mundur waktu sholat berikutnya.',
  },
  '/jadwal-shalat/kalender': {
    title: `Jadwal Sholat Makkah & Madinah ${bulanIni()}`,
    description: 'Jadwal shalat satu bulan penuh untuk Makkah, Madinah, dan kota Anda. Cocok untuk merencanakan ibadah selama umroh.',
  },
  '/jadwal-shalat/kiblat': {
    title: 'Arah Kiblat dari Lokasi Anda',
    description: 'Temukan arah kiblat dari lokasi Anda dengan kompas sederhana di ponsel.',
  },
  '/imam': {
    title: 'Jadwal Imam Masjidil Haram & Masjid Nabawi Hari Ini (Subuh sampai Isya)',
    description: 'Imam sholat Subuh sampai Isya hari ini di Masjidil Haram dan Masjid Nabawi, plus muadzin dan khatib Jumat. Diperbarui otomatis setiap hari.',
  },
  '/imam/murottal': {
    title: 'Video Murottal Imam Masjidil Haram & Nabawi',
    description: 'Kumpulan video tilawah shalat fardhu para imam Masjidil Haram dan Masjid Nabawi.',
  },
  '/cuaca': {
    title: `Cuaca Makkah & Madinah Hari Ini (${bulanIni()})`,
    description: 'Prakiraan cuaca Makkah dan Madinah: suhu, kelembapan, dan saran persiapan ibadah di Tanah Suci.',
  },
  '/peta': {
    title: 'Peta Pintu Masjidil Haram & Masjid Nabawi',
    description: 'Peta interaktif pintu masuk, titik suci, dan lokasi Raudhah di Masjidil Haram dan Masjid Nabawi.',
  },
  '/fasilitas': {
    title: 'Fasilitas Masjidil Haram & Masjid Nabawi',
    description: 'Lokasi toilet, tempat wudhu, eskalator, kursi roda, dan fasilitas lain di Masjidil Haram dan Masjid Nabawi.',
  },
  '/tren': {
    title: 'Jam Sepi Thawaf: Tren Keramaian Masjidil Haram per Pekan',
    description: 'Pola rata-rata kepadatan Masjidil Haram per hari dan jam, untuk memilih waktu thawaf yang lebih longgar.',
  },
  '/estimasi': {
    title: 'Estimasi Waktu Manasik Umroh: Thawaf, Sa’i & Tahallul',
    description: 'Hitung perkiraan lama thawaf, sa’i, dan tahallul sesuai waktu dan kondisi Anda.',
  },
  '/pendamping-umrah': {
    title: 'Pendamping Umroh: Tuntunan Langkah demi Langkah',
    description: 'Panduan umroh dari miqat, ihram, thawaf, sa’i, hingga tahallul, lengkap dengan doa di setiap langkah.',
  },
  '/pendamping-haji': {
    title: 'Pendamping Haji: Tuntunan Langkah demi Langkah',
    description: 'Panduan haji dari hari Tarwiyah, wukuf di Arafah, Muzdalifah, Mina, hingga thawaf wada’.',
  },
  '/belajar/umrah': {
    title: 'Tata Cara Umroh Lengkap dan Bacaannya, Sesuai Sunnah',
    description: 'Materi manasik umroh: persiapan, ihram, talbiyah, thawaf, shalat thawaf, sa’i, dan tahallul.',
  },
  '/belajar/haji': {
    title: 'Tata Cara Haji Lengkap dan Bacaannya, Sesuai Sunnah',
    description: 'Materi manasik haji tamattu’: Tarwiyah, Arafah, Muzdalifah, hari Nahr, Tasyriq, dan thawaf wada’.',
  },
  '/doa': {
    title: 'Doa Umroh, Haji & Dzikir Harian: Arab, Latin & Artinya',
    description: 'Dzikir pagi petang, doa harian, doa haji dan umroh, beserta teks Arab, latin, dan artinya.',
  },
  '/ziyarah': {
    title: 'Tempat Ziarah di Makkah & Madinah: Sejarah dan Keutamaan',
    description: 'Sejarah, keutamaan berdalil shahih, dan adab mengunjungi tempat ziarah di Makkah, Madinah, dan Thaif.',
  },
  '/sirah': {
    title: 'Sirah Nabawiyah: Perjalanan Hidup Rasulullah ﷺ',
    description: 'Sirah Nabawiyah dalam 26 bagian, dari kelahiran hingga wafat Rasulullah ﷺ, disertai dalil dan pelajaran.',
  },
  '/quran': {
    title: 'Al-Qur’an Mushaf Madinah 604 Halaman',
    description: 'Baca Al-Qur’an Mushaf Madinah per halaman lengkap dengan terjemahan, dan catat tadarus harian Anda.',
  },
  '/bahasa-arab': {
    title: 'Belajar Bahasa Arab untuk Jamaah Umroh & Haji',
    description: 'Frasa dan percakapan bahasa Arab sehari-hari untuk di hotel, pasar, taksi, dan masjid, lengkap dengan suara.',
  },
  '/bahasa-arab/dengar': {
    title: 'Frasa Arab yang Sering Didengar di Tanah Suci',
    description: 'Ungkapan bahasa Arab yang sering diucapkan petugas dan pedagang di Makkah dan Madinah, beserta artinya.',
  },
  '/bahasa-arab/latihan': {
    title: 'Latihan Bahasa Arab untuk Jamaah',
    description: 'Latih hafalan frasa bahasa Arab sehari-hari sebelum berangkat umroh atau haji.',
  },
  '/bahasa-arab/fusha': {
    title: 'Belajar Bahasa Arab Fusha A1 sampai C2',
    description: 'Kursus bahasa Arab baku berjenjang A1–C2: kosakata berharakat, nahwu dan sharaf, bacaan, percakapan, latihan, dan kuis.',
  },
  '/kajian': {
    title: 'Jadwal Kajian di Masjidil Haram & Masjid Nabawi',
    description: 'Jadwal majelis ilmu para ulama di Masjidil Haram dan Masjid Nabawi.',
  },
  '/fawaid': {
    title: 'Fawaid Kajian Haramain',
    description: 'Poster ringkasan faidah kajian dari Masjidil Haram dan Masjid Nabawi.',
  },
  '/video-kajian': {
    title: 'Video Kajian Ulama Haramain',
    description: 'Kumpulan video kajian dari ulama Masjidil Haram dan Masjid Nabawi.',
  },
  '/audio-adzan': {
    title: 'Audio Adzan Haramain, Talbiyah & Tilawah',
    description: 'Dengarkan adzan Masjidil Haram dan Masjid Nabawi, talbiyah, dan tilawah.',
  },
  '/berita': {
    title: 'Berita Haramain: Kabar Terbaru Makkah & Madinah',
    description: 'Kabar terbaru seputar Masjidil Haram, Masjid Nabawi, umroh, dan haji.',
  },
  '/hotel-kuliner': {
    title: 'Hotel Dekat Masjidil Haram & Masjid Nabawi',
    description: 'Daftar penginapan dalam radius 10 km dari Masjidil Haram dan Masjid Nabawi, lengkap dengan peta.',
  },
  '/kuliner': {
    title: 'Tempat Makan Dekat Masjidil Haram & Masjid Nabawi',
    description: 'Daftar restoran dan tempat makan di sekitar Masjidil Haram dan Masjid Nabawi, lengkap dengan peta.',
  },
  '/darurat': {
    title: 'Nomor Darurat di Arab Saudi untuk Jamaah Indonesia',
    description: 'Nomor penting selama di Arab Saudi: polisi, ambulans, KJRI, KBRI, dan layanan jamaah.',
  },
  '/roaming': {
    title: 'Paket Roaming Umroh & Haji Telkomsel, Indosat, XL: Aktif Sebelum Terbang',
    description: 'Paket kuota roaming resmi operator untuk umroh dan haji. Tanpa ganti nomor, WhatsApp dan OTP m-Banking tetap aktif.',
  },
  '/panduan': {
    title: 'Panduan Umroh: Doa Thawaf & Sa\'i, Niat, Raudhah, Roaming & Perlengkapan',
    description:
      'Kumpulan panduan praktis jamaah umroh: doa thawaf dan sa\'i, niat umroh, cara masuk Raudhah lewat Nusuk, paket roaming, dan daftar perlengkapan.',
  },
  '/store': {
    title: 'Haramain Store: Perlengkapan Umroh & Haji',
    description: 'Belanja perlengkapan dan produk pendukung ibadah umroh dan haji di Haramain Store.',
  },
  '/tentang': {
    title: 'Tentang Haramain Life',
    description: 'Haramain Life adalah pendamping ibadah jamaah umroh dan haji di Makkah dan Madinah.',
  },
  '/privasi': {
    title: 'Kebijakan Privasi Haramain Life',
    description: 'Bagaimana Haramain Life mengumpulkan dan menggunakan data Anda.',
  },
};

/**
 * Halaman tetap yang isinya terbuka tanpa login (penuh atau pratinjau). Halaman wajib login
 * (lihat RequireLogin di App.tsx) hanya menampilkan ajakan masuk bagi Google, jadi tidak
 * diajukan. Halaman detail (tiap ziyarah, bab sirah, kategori doa) ditambahkan oleh
 * src/seo/sitemap.ts saat build. Perbarui daftar ini bila sebuah halaman dibuka untuk umum.
 */
export const PUBLIC_PATHS = [
  '/',
  '/live/makkah',
  '/live/madinah',
  '/jadwal-shalat',
  '/imam',
  '/jadwal-shalat/kalender',
  '/jadwal-shalat/kiblat',
  '/cuaca',
  '/darurat',
  '/berita',
  '/store',
  '/roaming',
  '/panduan',
  '/belajar/umrah',
  '/belajar/haji',
  '/doa',
  '/ziyarah',
  '/sirah',
  '/tentang',
  '/privasi',
];

/** Halaman per kota (Makkah, Madinah, Thaif). */
for (const [slug, name] of Object.entries(CITY)) {
  STATIC_PAGES[`/ziyarah/sejarah/${slug}`] = {
    title: `Sejarah Kota ${name}`,
    description: `Sejarah kota ${name} dari masa ke masa, disertai dalil dan pelajaran untuk jamaah.`,
  };
  STATIC_PAGES[`/ziyarah/museum/${slug}`] = {
    title: `Museum di ${name}: Lokasi, Jam Buka & Tiket`,
    description: `Profil museum di ${name}, lokasi, jam buka, dan harga tiket masuk.`,
  };
  STATIC_PAGES[`/ziyarah/pejabat/${slug}`] = {
    title: `Pejabat Kota ${name}`,
    description: `Daftar pejabat yang memimpin kota ${name} dan pengurusan Haramain.`,
  };
  STATIC_PAGES[`/ziyarah/kampus/${slug}`] = {
    title: `Kampus & Universitas di ${name}`,
    description: `Daftar kampus dan universitas di ${name}.`,
  };
}

/** Pola halaman dengan parameter. Urutan penting: yang lebih khusus dulu. */
const PATTERNS: [RegExp, (m: RegExpMatchArray) => PageMeta][] = [
  [/^\/live$/, () => STATIC_PAGES['/live/makkah']],
  [/^\/doa\/[\w-]+$/, () => STATIC_PAGES['/doa']],
  [/^\/panduan\/[\w-]+$/, () => STATIC_PAGES['/panduan']],
  [/^\/ziyarah\/sejarah\/(makkah|madinah|taif)\/[\w-]+$/, (m) => STATIC_PAGES[`/ziyarah/sejarah/${m[1]}`]],
  [/^\/ziyarah\/[\w-]+$/, () => STATIC_PAGES['/ziyarah']],
  [/^\/sirah\/[\w-]+$/, () => STATIC_PAGES['/sirah']],
  [/^\/bahasa-arab\/fusha\/[\w-]+(\/[\w-]+)?$/, () => STATIC_PAGES['/bahasa-arab/fusha']],
  [/^\/bahasa-arab\/(frasa|dialog)\/[\w-]+$/, () => STATIC_PAGES['/bahasa-arab']],
  [/^\/berita\/[^/]+$/, () => STATIC_PAGES['/berita']],
  [
    /^\/quran\/hal\/(\d+)$/,
    (m) => ({
      title: `Al-Qur’an Halaman ${m[1]}: Mushaf Madinah`,
      description: `Baca Al-Qur’an Mushaf Madinah halaman ${m[1]} lengkap dengan terjemahan bahasa Indonesia.`,
    }),
  ],
  // Halaman pribadi atau transaksi: tidak diindeks
  [/^\/(admin|masuk|riwayat|profil|jurnal|quran\/tadarus)(\/.*)?$/, () => PRIVATE],
  [/^\/(roaming|store)\/pesanan\/.+$/, () => PRIVATE],
];

const PRIVATE: PageMeta = { ...HOME, noindex: true };

export const NOT_FOUND: PageMeta = {
  title: 'Halaman tidak ditemukan',
  description: HOME.description,
  noindex: true,
};

/** Normalisasi path: tanpa garis miring di akhir (kecuali beranda). */
export function normalizePath(pathname: string): string {
  const p = pathname.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

/** Meta untuk sebuah path. Path yang tidak dikenal dianggap 404 (noindex). */
export function metaForPath(pathname: string): PageMeta {
  const p = normalizePath(pathname);
  if (STATIC_PAGES[p]) return STATIC_PAGES[p];
  for (const [re, fn] of PATTERNS) {
    const m = p.match(re);
    if (m) return fn(m);
  }
  return NOT_FOUND;
}

/** Judul lengkap di tab browser & hasil pencarian. */
export function fullTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}
