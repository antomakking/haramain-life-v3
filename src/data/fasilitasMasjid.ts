/**
 * Fasilitas & layanan di dalam / sekitar Masjidil Haram dan Masjid Nabawi.
 * Sumber: haj.gov.sa (Kementerian Haji & Umrah), General Authority for the Care of the
 * Affairs of the Grand Mosque and the Prophet's Mosque (via SPA/Arab News/Saudi Gazette),
 * Saudipedia. Lokasi & jam dapat berubah (renovasi, musim haji), jadi selalu ada catatan
 * untuk memastikan ke petugas atau pusat layanan.
 * Diperiksa: Desember 2026.
 */
import type { City } from '../lib/prayer';

export type FacilityGroup = 'ilmu' | 'layanan' | 'mobilitas' | 'kesehatan';

export interface Facility {
  id: string;
  group: FacilityGroup;
  title: string;
  desc: string;
  where?: string;
  hours?: string;
  tip?: string;
}

export const FACILITY_GROUPS: { value: FacilityGroup; label: string }[] = [
  { value: 'ilmu', label: 'Ilmu & ibadah' },
  { value: 'layanan', label: 'Layanan jamaah' },
  { value: 'mobilitas', label: 'Kursi roda & mobilitas' },
  { value: 'kesehatan', label: 'Kesehatan & darurat' },
];

export const FACILITIES: Record<City, Facility[]> = {
  makkah: [
    {
      id: 'perpustakaan',
      group: 'ilmu',
      title: 'Perpustakaan Masjidil Haram',
      desc: 'Salah satu perpustakaan tertua di dunia Islam, berisi puluhan ribu buku termasuk kitab langka. Selain ruang baca di dalam masjid, ada gedung perpustakaan Makkah di kawasan Batha Quraisy dekat Masjidil Haram.',
      where: 'Lantai 2, dekat Gerbang Raja Fahd (Gerbang 79)',
      hours: 'Dapat dikunjungi sepanjang hari',
      tip: 'Sebagian ruang pernah ditutup sementara untuk renovasi; tanyakan ke petugas gerbang sebelum naik.',
    },
    {
      id: 'kajian',
      group: 'ilmu',
      title: 'Kajian & halaqah Al-Qur’an',
      desc: 'Pelajaran agama oleh para ulama dan halaqah hafalan/tahsin Al-Qur’an diadakan di berbagai sudut masjid, umumnya setelah shalat fardhu.',
      tip: 'Mushaf berbagai ukuran dan terjemahan tersedia di rak-rak masjid; kembalikan ke rak setelah dibaca.',
    },
    {
      id: 'terjemah-khutbah',
      group: 'ilmu',
      title: 'Terjemahan khutbah Jumat',
      desc: 'Khutbah Jumat diterjemahkan langsung ke beberapa bahasa, termasuk Bahasa Indonesia, dan rekamannya diunggah di kanal resmi.',
      tip: 'Rekaman terjemahan bisa ditonton di menu Video Kajian → Khutbah & Presidensi.',
    },
    {
      id: 'pameran',
      group: 'ilmu',
      title: 'Pameran & Kompleks Kiswah',
      desc: 'Otoritas Dua Masjid Suci menggelar pameran tetap dan keliling di dalam dan luar Masjidil Haram. Kompleks Raja Abdulaziz untuk Kiswah Ka’bah juga menerima kunjungan.',
      tip: 'Lihat juga menu Ziyarah → Museum Makkah untuk jam kunjung dan lokasi.',
    },
    {
      id: 'pusat-layanan',
      group: 'layanan',
      title: 'Pusat Layanan Tamu (Inaya)',
      desc: 'Pusat layanan 24 jam untuk pertanyaan, prioritas lansia & difabel, penitipan anak hilang, penitipan barang, serta barang hilang. Lokasinya bisa dicari lewat kode QR di area masjid.',
      hours: '24 jam',
    },
    {
      id: 'barang-hilang',
      group: 'layanan',
      title: 'Barang hilang (Lost & Found)',
      desc: 'Pusat barang hilang melayani laporan dan pengambilan barang. Laporan juga bisa dibuat secara elektronik lewat Absher, lengkap dengan foto atau dokumen.',
      where: 'Pelataran timur (eastern courtyard)',
      hours: '24 jam',
    },
    {
      id: 'penitipan',
      group: 'layanan',
      title: 'Loker / penitipan barang',
      desc: 'Jangan tinggalkan tas di gerbang atau pelataran. Simpan barang di tempat penitipan yang disediakan.',
      where: 'Sisi timur dekat Perpustakaan Makkah, dan sisi barat dekat Gerbang 64',
    },
    {
      id: 'zamzam',
      group: 'layanan',
      title: 'Air Zamzam',
      desc: 'Air Zamzam dingin dan biasa tersedia di termos/dispenser di seluruh area masjid, termasuk lantai atas dan pelataran.',
      tip: 'Gelas sekali pakai tersedia di samping dispenser; buang ke tempat sampah yang disediakan.',
    },
    {
      id: 'tahallul',
      group: 'layanan',
      title: 'Layanan tahallul (cukur) gratis',
      desc: 'Otoritas Masjidil Haram menyediakan layanan cukur gratis untuk jamaah yang menyelesaikan umrah/haji.',
      tip: 'Tanyakan titik layanannya ke petugas atau pusat layanan tamu.',
    },
    {
      id: 'kursi-roda',
      group: 'mobilitas',
      title: 'Kursi roda gratis',
      desc: 'Kursi roda manual gratis (didorong sendiri atau keluarga) untuk tawaf dan sa’i.',
      where: 'Pelataran timur dekat Gerbang 19 (Bab As-Salam) dan pelataran barat di Jembatan Syubaikah (Gerbang 64)',
      hours: '24 jam',
      tip: 'Siapkan paspor/kartu identitas saat meminjam.',
    },
    {
      id: 'skuter',
      group: 'mobilitas',
      title: 'Skuter listrik & kursi roda berbayar',
      desc: 'Skuter/kereta listrik dan kursi roda yang didorong petugas untuk tawaf dan sa’i, dipesan lewat aplikasi Tanaqol atau di loket.',
      where: 'Lantai sa’i (Gerbang 14), tangga Al-Arqam (Gerbang 16), Jembatan Syubaikah (Gerbang 64)',
    },
    {
      id: 'gelang',
      group: 'mobilitas',
      title: 'Gelang keamanan difabel & lansia',
      desc: 'Gelang identitas gratis untuk jamaah difabel agar mudah dibantu bila terpisah dari rombongan.',
      where: 'Gerbang Raja Fahd, Gerbang Ismail, dan pelataran timur (dekat kantor barang hilang)',
      tip: 'Ambil saat tiba, sebelum masuk area mataf.',
    },
    {
      id: 'kesehatan',
      group: 'kesehatan',
      title: 'Pos kesehatan & P3K',
      desc: 'Pos pertolongan pertama tersebar di dalam dan sekitar masjid. Dalam keadaan darurat, hubungi petugas terdekat atau telepon 911.',
      tip: 'Nomor darurat lengkap ada di menu Kontak Darurat.',
    },
  ],
  madinah: [
    {
      id: 'perpustakaan',
      group: 'ilmu',
      title: 'Perpustakaan Masjid Nabawi',
      desc: 'Perpustakaan di atap barat masjid dengan lebih dari 170 ribu buku, ruang manuskrip, buku langka, perpustakaan audio, komputer untuk buku digital, serta mushaf Braille.',
      where: 'Atap sisi barat; naik lewat eskalator Gerbang 10',
      hours: 'Dilaporkan buka 24 jam (situs resmi mencantumkan 08.00–22.00)',
      tip: 'Jam dapat berubah sesuai musim; tanyakan ke petugas Gerbang 10.',
    },
    {
      id: 'kajian',
      group: 'ilmu',
      title: 'Kajian setelah shalat',
      desc: 'Pelajaran agama oleh ulama yang ahli di bidang syariah diadakan setelah setiap shalat fardhu, dan jamaah boleh ikut mendengarkan.',
    },
    {
      id: 'halaqah',
      group: 'ilmu',
      title: 'Halaqah hafalan Al-Qur’an',
      desc: 'Halaqah tahfizh untuk pengunjung. Pendaftaran langsung di dalam Masjid Nabawi atau lewat situs resmi.',
    },
    {
      id: 'mushaf',
      group: 'ilmu',
      title: 'Mushaf, terjemahan & Braille',
      desc: 'Mushaf berbagai ukuran dan terjemahan dalam banyak bahasa tersedia di seluruh masjid, termasuk mushaf Braille untuk tunanetra.',
    },
    {
      id: 'terjemah-khutbah',
      group: 'ilmu',
      title: 'Terjemahan khutbah Jumat',
      desc: 'Khutbah Jumat diterjemahkan langsung ke tujuh bahasa melalui frekuensi radio.',
      tip: 'Bawa radio kecil atau HP dengan radio FM dan earphone; tanyakan frekuensinya ke petugas.',
    },
    {
      id: 'pameran',
      group: 'ilmu',
      title: 'Pameran Arsitektur Masjid Nabawi',
      desc: 'Pameran interaktif tentang perkembangan arsitektur Masjid Nabawi dari masa ke masa.',
      where: 'Pelataran selatan, seberang pintu keluar 308 dan 309',
    },
    {
      id: 'raudhah',
      group: 'ilmu',
      title: 'Raudhah',
      desc: 'Kunjungan ke Raudhah memakai jadwal (tasrih) yang dipesan lewat aplikasi Nusuk. Datang sesuai waktu dan pintu yang tertera.',
      tip: 'Jadwal sering penuh; pesan jauh hari dan pantau slot baru di Nusuk.',
    },
    {
      id: 'pusat-layanan',
      group: 'layanan',
      title: 'Pusat Layanan Tamu',
      desc: 'Pusat layanan 24 jam: pertanyaan, bantuan Nusuk, peminjaman kursi roda, bantuan jamaah tersesat, panggilan medis darurat, dan gelang pengaman untuk lansia & anak.',
      hours: '24 jam',
    },
    {
      id: 'anak-hilang',
      group: 'layanan',
      title: 'Kantor anak hilang',
      desc: 'Kantor utama untuk anak yang terpisah dari keluarga, ditambah dua kantor di ruang shalat wanita sisi timur dan barat.',
      where: 'Dinding Baqi’, seberang pintu pelataran 34C',
    },
    {
      id: 'barang-hilang',
      group: 'layanan',
      title: 'Barang hilang',
      desc: 'Kantor barang hilang di bawah Keamanan Masjid Nabawi membantu mencari dan menyerahkan barang yang hilang.',
      tip: 'Untuk laporan penting lainnya, datangi kantor keamanan di Gerbang Ash-Shiddiq (2), Gerbang 7, Gerbang 33, atau pintu pelataran 7A/21A.',
    },
    {
      id: 'zamzam',
      group: 'layanan',
      title: 'Air Zamzam',
      desc: 'Air Zamzam dalam wadah steril dan dingin tersedia di dalam masjid, pelataran, dan atap.',
    },
    {
      id: 'parkir',
      group: 'layanan',
      title: 'Parkir bawah tanah',
      desc: 'Parkir di bawah Masjid Nabawi berkapasitas sekitar 4.300 mobil dengan 6 pintu masuk dari jalan-jalan utama.',
    },
    {
      id: 'kursi-roda',
      group: 'mobilitas',
      title: 'Kursi roda & kereta gratis',
      desc: 'Kursi roda manual dan kereta dorong dapat dipinjam gratis dari kantor pengelola gerbang dan titik layanan.',
      where: 'Peminjaman kereta gratis di pintu 309 dan 343',
    },
    {
      id: 'kursi-lipat',
      group: 'mobilitas',
      title: 'Kursi shalat & akses difabel',
      desc: 'Kursi lipat ringan untuk lansia dan yang berhalangan, lift, jalur landai di gerbang, serta ruang shalat khusus difabel.',
    },
    {
      id: 'kesehatan',
      group: 'kesehatan',
      title: 'Pos kesehatan',
      desc: 'Pusat kesehatan Kementerian Kesehatan di sekitar Masjid Nabawi melayani jamaah 24 jam. Dalam keadaan darurat, minta bantuan petugas terdekat atau telepon 911.',
      tip: 'Nomor darurat lengkap ada di menu Kontak Darurat.',
    },
  ],
};

export const FACILITY_SOURCES: { label: string; url: string }[] = [
  { label: 'Kementerian Haji & Umrah (haj.gov.sa)', url: 'https://haj.gov.sa/en/Al-Madinah-Al-Munawwarah/Information-About-the-Prophets-Mosque' },
  { label: 'Otoritas Urusan Masjidil Haram & Masjid Nabawi', url: 'https://pep.gov.sa/en' },
];
