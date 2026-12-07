/**
 * Pejabat & kampus di Makkah, Madinah, dan Thaif.
 * Data jabatan diverifikasi per Desember 2026 dari keputusan kerajaan (Umm Al-Qura/SPA)
 * dan pemberitaan resmi Saudi. Jabatan dapat berubah sewaktu-waktu.
 */
import type { ZCity } from '../lib/zcity';

export const KOTA_INFO_UPDATED = 'Desember 2026 (Jumadil Akhir 1448 H)';

export type OfficialGroup = 'pimpinan' | 'teknis' | 'haramain';

export interface Official {
  id: string;
  city: ZCity | 'both';
  /** Juga ditampilkan di kota lain, mis. Amir Wilayah Makkah yang membawahi Thaif. */
  alsoIn?: ZCity[];
  group: OfficialGroup;
  name: string;
  arabic: string;
  /** Sapaan/gelar, mis. "Pangeran", "Insinyur". */
  honor?: string;
  position: string;
  positionAr: string;
  since?: string;
  profile: string[];
  /** Tugas utama lembaga yang dipimpin. */
  duties?: string[];
  sources: string[];
}

export const OFFICIAL_GROUPS: Record<OfficialGroup, string> = {
  pimpinan: 'Pimpinan Wilayah',
  teknis: 'Pejabat Teknis Kota',
  haramain: 'Pengelola Haramain & Ibadah Haji',
};

export const OFFICIALS: Official[] = [
  // ===================== MAKKAH =====================
  {
    id: 'khalid-alfaisal',
    city: 'makkah',
    alsoIn: ['taif'],
    group: 'pimpinan',
    honor: 'Pangeran',
    name: 'Khalid Al-Faisal bin Abdulaziz Al Saud',
    arabic: 'الأمير خالد الفيصل بن عبدالعزيز',
    position: 'Gubernur (Amir) Wilayah Makkah Al-Mukarramah · Penasihat Raja · Ketua Komite Haji Pusat',
    positionAr: 'مستشار خادم الحرمين الشريفين أمير منطقة مكة المكرمة رئيس لجنة الحج المركزية',
    since: '2007 (periode kedua sejak 2015)',
    profile: [
      'Putra Raja Faisal bin Abdulaziz, lahir di Makkah tahun 1940.',
      'Menjabat Amir Wilayah Asir selama sekitar 36 tahun (1971–2007), lalu Amir Wilayah Makkah (2007–2013), Menteri Pendidikan (2013–2015), dan kembali menjadi Amir Makkah sejak 2015.',
      'Sebagai Ketua Komite Haji Pusat, beliau memimpin koordinasi seluruh instansi yang melayani jamaah haji di wilayah Makkah, termasuk Jeddah dan Masya’ir.',
      'Dikenal juga sebagai penyair dan pelukis, serta pendiri Arab Thought Foundation.',
    ],
    duties: [
      'Memimpin pemerintahan wilayah Makkah, termasuk Kota Makkah, Jeddah, dan Thaif',
      'Mengoordinasikan keamanan, pelayanan publik, dan pembangunan wilayah',
      'Memimpin Komite Haji Pusat setiap musim haji',
    ],
    sources: ['SFDA (gov.sa): “مستشار خادم الحرمين الشريفين أمير منطقة مكة المكرمة رئيس لجنة الحج المركزية”', 'Sabq, Okaz 2026'],
  },
  {
    id: 'saud-mishaal',
    city: 'makkah',
    group: 'pimpinan',
    honor: 'Pangeran',
    name: 'Saud bin Mishaal bin Abdulaziz Al Saud',
    arabic: 'الأمير سعود بن مشعل بن عبدالعزيز',
    position: 'Wakil Gubernur Wilayah Makkah Al-Mukarramah',
    positionAr: 'نائب أمير منطقة مكة المكرمة',
    since: '12 Desember 2023',
    profile: [
      'Diangkat melalui keputusan kerajaan tanggal 12 Desember 2023 dengan peringkat “al-martabah al-mumtazah”.',
      'Memimpin Komite Tetap Haji dan Umrah yang membahas kesiapan setiap musim haji dan umrah.',
      'Pada musim haji 1447 H beliau mewakili Raja Salman memimpin prosesi pencucian Ka’bah.',
      'Aktif meninjau proyek pembangunan Makkah bersama Wali Kota dan CEO Komisi Kerajaan.',
    ],
    sources: ['Asharq: keputusan kerajaan 12/12/2023', 'Sabq: memimpin Komite Tetap Haji & Umrah (2026); pencucian Ka’bah (Juni 2026)'],
  },
  {
    id: 'musaed-aldawood',
    city: 'makkah',
    group: 'teknis',
    name: 'Musaed bin Abdulaziz Al-Dawood',
    arabic: 'مساعد بن عبدالعزيز الداود',
    position: 'Wali Kota (Amin) Al-‘Ashimah Al-Muqaddasah (Makkah)',
    positionAr: 'أمين العاصمة المقدسة',
    since: '12 Desember 2023',
    profile: [
      'Diangkat dengan Keputusan Kerajaan No. A/212 tanggal 28/5/1445 H (12 Desember 2023).',
      'Memimpin Amanah Al-‘Ashimah Al-Muqaddasah, lembaga kotapraja yang mengurus layanan kota Makkah dan Masya’ir: kebersihan, jalan, drainase, perizinan, dan investasi kota.',
      'Program yang ia sampaikan antara lain perluasan jaringan drainase hujan dan banjir (target 85% dalam empat tahun) dan pemindahan gudang/bengkel dari permukiman.',
      'Pada 2026 Makkah meraih peringkat ke-50 dunia dalam Smart City Index IMD.',
    ],
    duties: ['Kebersihan & pengelolaan sampah di kawasan sekitar Masjidil Haram', 'Infrastruktur jalan, taman, dan drainase', 'Investasi dan perizinan usaha kota'],
    sources: ['Keputusan Kerajaan A/212 (Umm Al-Qura No. 5011)', 'Ajel, Okaz 2026'],
  },
  {
    id: 'saleh-alrasheed',
    city: 'makkah',
    group: 'teknis',
    honor: 'Insinyur',
    name: 'Saleh bin Ibrahim Al-Rasheed',
    arabic: 'المهندس صالح بن إبراهيم الرشيد',
    position: 'CEO Komisi Kerajaan untuk Kota Makkah dan Masya’ir Suci',
    positionAr: 'الرئيس التنفيذي للهيئة الملكية لمدينة مكة المكرمة والمشاعر المقدسة',
    since: '2022',
    profile: [
      'Penunjukannya disetujui Putra Mahkota Pangeran Mohammed bin Salman, yang juga Ketua Dewan Komisi Kerajaan.',
      'Bergelar MBA dari IMD Business School (Swiss) dan sarjana Ilmu Komputer dan Teknologi Informasi dari King Saud University.',
      'Sebelumnya menjabat Gubernur Otoritas UKM “Monsha’at” dan Direktur Jenderal Otoritas Kota Industri “MODON”.',
      'Memimpin perencanaan besar Makkah: rencana induk kota, kawasan permukiman tertata, Jalan Lingkar 2–4, bus Makkah, kajian Metro Makkah dan bandara Makkah.',
    ],
    duties: ['Rencana induk kota Makkah & Masya’ir', 'Transportasi umum (bus Makkah, kajian metro)', 'Pengembangan kawasan & proyek besar sekitar Haram'],
    sources: ['Okaz (persetujuan Putra Mahkota)', 'Saudipedia', 'HRSD gov.sa (Mei 2026)'],
  },
  {
    id: 'saleh-aljabri',
    city: 'makkah',
    group: 'teknis',
    honor: 'Mayor Jenderal',
    name: 'Saleh Al-Jabri',
    arabic: 'اللواء صالح الجابري',
    position: 'Direktur Kepolisian Wilayah Makkah',
    positionAr: 'مدير شرطة منطقة مكة المكرمة',
    profile: [
      'Memimpin Kepolisian Wilayah Makkah, termasuk satuan patroli, lalu lintas, dan koordinasi keamanan di Kota Suci.',
      'Disebut dalam pemberitaan Juni 2026 saat Wakil Gubernur Makkah menyematkan pangkat baru kepada para perwira keamanan.',
    ],
    sources: ['Sabq, 23 Juni 2026'],
  },

  // ===================== MADINAH =====================
  {
    id: 'salman-sultan',
    city: 'madinah',
    group: 'pimpinan',
    honor: 'Pangeran',
    name: 'Salman bin Sultan bin Abdulaziz Al Saud',
    arabic: 'الأمير سلمان بن سلطان بن عبدالعزيز',
    position: 'Gubernur (Amir) Wilayah Madinah Al-Munawwarah',
    positionAr: 'أمير منطقة المدينة المنورة',
    since: '12 Desember 2023',
    profile: [
      'Diangkat dengan peringkat menteri melalui keputusan kerajaan tanggal 12 Desember 2023, menggantikan Pangeran Faisal bin Salman yang menjadi Penasihat Khusus Raja.',
      'Lulusan sarjana Ilmu Militer dari King Abdulaziz Military Academy (1417 H).',
      'Berkarier di Atase Militer Kedutaan Saudi di Washington (1420 H) dan kantor Duta Besar Pangeran Bandar bin Sultan (1423 H).',
      'Pada 1424 H beralih dari dinas militer dengan pangkat kapten ke Kementerian Luar Negeri sebagai Menteri Berkuasa Penuh; kemudian menduduki sejumlah jabatan di sektor pertahanan.',
    ],
    duties: ['Memimpin pemerintahan wilayah Madinah (termasuk Yanbu, Al-Ula, Badr, Khaibar)', 'Mengawasi pembangunan dan pelayanan bagi penduduk dan peziarah Masjid Nabawi'],
    sources: ['Umm Al-Qura (keputusan 28/5/1445 H)', 'Sabq: profil “Salman bin Sultan, militer dan diplomat”'],
  },
  {
    id: 'saud-nahar',
    city: 'madinah',
    group: 'pimpinan',
    honor: 'Pangeran',
    name: 'Saud bin Nahar bin Saud Al Saud',
    arabic: 'الأمير سعود بن نهار بن سعود بن عبدالعزيز',
    position: 'Wakil Gubernur Wilayah Madinah Al-Munawwarah',
    positionAr: 'نائب أمير منطقة المدينة المنورة',
    since: '12 Februari 2026',
    profile: [
      'Diangkat dengan Keputusan Kerajaan No. A/242 tanggal 24 Sya’ban 1447 H (12 Februari 2026).',
      'Sebelumnya menjabat Gubernur (Muhafiz) Thaif.',
      'Juga menjadi Wakil Ketua Komite Tinggi Pengembangan Sektor Kurma di Madinah.',
    ],
    sources: ['Keputusan Kerajaan A/242 (Umm Al-Qura No. 5144)', 'Okaz, Sabq 2026'],
  },
  {
    id: 'fahd-albulaihshi',
    city: 'madinah',
    group: 'teknis',
    honor: 'Insinyur',
    name: 'Fahd bin Mohammed Al-Bulaihshi',
    arabic: 'المهندس فهد بن محمد البليهشي',
    position: 'Wali Kota (Amin) Wilayah Madinah · CEO Otoritas Pengembangan Wilayah Madinah',
    positionAr: 'أمين منطقة المدينة المنورة والرئيس التنفيذي لهيئة تطوير منطقة المدينة المنورة',
    since: '2020 (Amin); 2017 (Otoritas Pengembangan)',
    profile: [
      'Ditunjuk sebagai Sekretaris Jenderal Otoritas Pengembangan Madinah pada 19 Muharram 1439 H.',
      'Diangkat sebagai Amin Wilayah Madinah melalui keputusan kerajaan pada Ramadhan 1441 H (Mei 2020), sehingga memimpin dua lembaga sekaligus.',
      'Masa tugasnya diperpanjang empat tahun pada Maret 2024.',
      'Di bawah kepemimpinannya, Madinah masuk daftar “32 Places to Watch 2026” versi The Place Brand Observer berkat program humanisasi kota (ansanah).',
    ],
    duties: ['Layanan kota Madinah: kebersihan, jalan, taman, perizinan', 'Perencanaan & pengembangan wilayah', 'Program humanisasi kawasan sekitar Masjid Nabawi'],
    sources: ['Sabq (keputusan kerajaan 2020)', 'Al-Madina (2024, 2026)'],
  },
  {
    id: 'abdulrahman-alharbi',
    city: 'madinah',
    group: 'teknis',
    name: 'Abdulrahman bin Dubai Al-Harbi',
    arabic: 'عبدالرحمن بن دبي الحربي',
    position: 'CEO Klaster Kesehatan Madinah (Madinah Health Cluster)',
    positionAr: 'الرئيس التنفيذي لتجمع المدينة المنورة الصحي',
    profile: [
      'Memimpin jaringan rumah sakit dan puskesmas pemerintah di Madinah, termasuk layanan kesehatan bagi peziarah Masjid Nabawi.',
      'Pada Oktober 2026 melaporkan capaian dan penghargaan klaster sepanjang 2026 di bidang mutu layanan, pengalaman pasien, dan kepemimpinan kesehatan.',
    ],
    sources: ['Sabq, 6 Oktober 2026'],
  },
  {
    id: 'ahmed-alhudhaify',
    city: 'madinah',
    group: 'haramain',
    honor: 'Syaikh Dr.',
    name: 'Ahmad bin Ali Al-Hudzaifi',
    arabic: 'الشيخ الدكتور أحمد بن علي الحذيفي',
    position: 'Asisten Kepala Urusan Keagamaan Masjid Nabawi',
    positionAr: 'مساعد رئيس الشؤون الدينية بالمسجد النبوي',
    profile: [
      'Memimpin urusan keagamaan di Masjid Nabawi: imam dan muadzin, halaqah ilmu, bimbingan, serta penerjemahan khutbah.',
      'Hadir pada peluncuran sistem cerdas pelayanan tanya-jawab syar’i di Haramain (November 2026).',
    ],
    sources: ['Al-Madina, 19 November 2026'],
  },
  {
    id: 'turki-albunyan',
    city: 'madinah',
    group: 'haramain',
    honor: 'Insinyur',
    name: 'Turki bin Abdulaziz Al-Bunyan',
    arabic: 'المهندس تركي بن عبدالعزيز البنيان',
    position: 'Wakil CEO Otoritas Haramain untuk Urusan Masjid Nabawi',
    positionAr: 'نائب الرئيس التنفيذي للعناية بشؤون المسجد النبوي',
    profile: [
      'Mengelola operasional fisik dan layanan Masjid Nabawi: kebersihan, pendingin udara, payung, karpet, pintu, dan layanan pengunjung.',
      'Mendampingi CEO Otoritas Haramain dalam pemaparan kesiapan musim umrah kepada Wakil Gubernur Madinah (2026).',
    ],
    sources: ['Al-Madina 2026'],
  },

  // ===================== HARAMAIN (MAKKAH & MADINAH) =====================
  {
    id: 'tawfiq-alrabiah',
    city: 'both',
    group: 'haramain',
    honor: 'Dr.',
    name: 'Tawfiq bin Fawzan Al-Rabiah',
    arabic: 'الدكتور توفيق بن فوزان الربيعة',
    position: 'Menteri Haji dan Umrah · Ketua Dewan Otoritas Umum Pengurusan Masjidil Haram & Masjid Nabawi',
    positionAr: 'وزير الحج والعمرة رئيس مجلس إدارة الهيئة العامة للعناية بشؤون المسجد الحرام والمسجد النبوي',
    since: 'Ketua Dewan Otoritas Haramain sejak Agustus 2023',
    profile: [
      'Sebelumnya menjabat Menteri Perdagangan dan Menteri Kesehatan Arab Saudi.',
      'Diangkat sebagai Ketua Dewan Otoritas Umum Pengurusan Masjidil Haram dan Masjid Nabawi melalui keputusan kerajaan 21/1/1445 H (Agustus 2023).',
      'Mengumumkan aturan musim haji 2026, antara lain kewajiban sertifikat kelayakan kesehatan (istitha’ah) dan kartu Nusuk.',
      'Pada Mei 2026 menyampaikan sinergi 60 instansi pemerintah dan lebih dari 100 inisiatif untuk mempermudah perjalanan jamaah haji.',
    ],
    duties: ['Regulasi haji & umrah, kuota, dan visa ibadah', 'Platform Nusuk', 'Pengawasan perusahaan penyelenggara layanan jamaah'],
    sources: ['Okaz/Sabq: keputusan kerajaan 21/1/1445 H', 'Al-Ain, Al-Madina 2026', 'HRSD gov.sa (25 Mei 2026)'],
  },
  {
    id: 'abdulrahman-alsudais',
    city: 'both',
    group: 'haramain',
    honor: 'Syaikh Prof. Dr.',
    name: 'Abdurrahman bin Abdulaziz As-Sudais',
    arabic: 'الشيخ الدكتور عبدالرحمن بن عبدالعزيز السديس',
    position: 'Kepala Urusan Keagamaan Masjidil Haram & Masjid Nabawi (setingkat menteri) · Imam & Khatib Masjidil Haram',
    positionAr: 'رئيس الشؤون الدينية بالمسجد الحرام والمسجد النبوي',
    since: 'Agustus 2023 (jabatan saat ini)',
    profile: [
      'Diangkat sebagai Kepala Urusan Keagamaan Haramain dengan peringkat menteri melalui keputusan kerajaan 21/1/1445 H (Agustus 2023).',
      'Sebelumnya memimpin Kepresidenan Umum Urusan Masjidil Haram dan Masjid Nabawi, yang kemudian diubah menjadi otoritas umum terpisah untuk urusan operasional.',
      'Imam dan khatib Masjidil Haram sejak 1404 H (1984), dikenal luas melalui bacaan Al-Qur’annya.',
      'Pada November 2026 meluncurkan sistem cerdas berbasis AI untuk layanan bimbingan dan jawaban syar’i bagi pengunjung Haramain.',
    ],
    duties: ['Imam, muadzin, khatib, dan halaqah ilmu di dua masjid suci', 'Bimbingan keagamaan & penerjemahan khutbah', 'Kulliyah dan Ma’had di Masjidil Haram & Masjid Nabawi'],
    sources: ['Keputusan kerajaan A/31 tanggal 21/1/1445 H', 'Al-Madina, 18–19 November 2026'],
  },
  {
    id: 'ghazi-alshahrani',
    city: 'both',
    group: 'haramain',
    honor: 'Insinyur',
    name: 'Ghazi bin Dhafer Al-Shahrani',
    arabic: 'المهندس غازي بن ظافر الشهراني',
    position: 'CEO Otoritas Umum Pengurusan Masjidil Haram & Masjid Nabawi',
    positionAr: 'الرئيس التنفيذي للهيئة العامة للعناية بشؤون المسجد الحرام والمسجد النبوي',
    profile: [
      'Memimpin otoritas yang bertanggung jawab atas operasional fisik dan layanan kedua masjid suci: kebersihan, pemeliharaan, pendingin, air Zamzam, pengaturan arus jamaah, dan layanan pengunjung.',
      'Pada November 2026 memaparkan peta jalan teknologi untuk sistem operasional fasilitas Haramain yang memanfaatkan teknologi Revolusi Industri Keempat.',
      'Mengangkat Dr. Sa’d Al-Asmari sebagai juru bicara resmi otoritas (November 2026).',
    ],
    duties: ['Operasional & pemeliharaan Masjidil Haram dan Masjid Nabawi', 'Pengelolaan arus jamaah dan layanan pengunjung', 'Distribusi air Zamzam di dalam masjid'],
    sources: ['Sabq, Okaz 2026'],
  },

  // ===================== THAIF =====================
  {
    id: 'fawaz-sultan',
    city: 'taif',
    group: 'pimpinan',
    honor: 'Pangeran',
    name: 'Fawaz bin Sultan bin Abdulaziz Al Saud',
    arabic: 'الأمير فواز بن سلطان بن عبدالعزيز',
    position: 'Gubernur (Muhafiz) Thaif',
    positionAr: 'محافظ الطائف',
    since: 'Februari 2026 (24 Sya’ban 1447 H)',
    profile: [
      'Diangkat melalui Perintah Kerajaan No. (A/244) tanggal 24/8/1447 H sebagai Gubernur Thaif dengan peringkat Al-Mumtazah (jenjang tertinggi pejabat negara), menggantikan Pangeran Saud bin Nahar yang dipindah menjadi Wakil Amir Wilayah Madinah.',
      'Putra Pangeran Sultan bin Abdulaziz, mantan Putra Mahkota dan Menteri Pertahanan Arab Saudi.',
      'Sepanjang 2026 memimpin persiapan layanan jamaah haji di Bandara Internasional Thaif serta miqat As-Sail Al-Kabir dan Wadi Muhrim, dan meninjau kawasan bersejarah Thaif.',
    ],
    duties: [
      'Memimpin pemerintahan Muhafazah Thaif di bawah Amir Wilayah Makkah',
      'Mengoordinasikan layanan jamaah yang melewati bandara dan dua miqat Thaif',
      'Mengawasi proyek pembangunan dan pelayanan publik di Thaif',
    ],
    sources: ['Umm Al-Qura (uqn.gov.sa): perintah kerajaan', 'Ajel, Al-Watan, An-Nahar (12 Feb 2026)', 'Okaz, Arab News 2026'],
  },
  {
    id: 'abdullah-alzaydi',
    city: 'taif',
    group: 'teknis',
    honor: 'Insinyur',
    name: 'Abdullah bin Khamis Al-Zaydi',
    arabic: 'المهندس عبدالله بن خميس الزايدي',
    position: 'Amin (Wali Kota) Muhafazah Thaif',
    positionAr: 'أمين محافظة الطائف',
    profile: [
      'Memimpin Amanah (pemerintah kota) Thaif dan kantor-kantor baladiyah di bawahnya.',
      'Pada musim haji 1447 H memimpin program “Thaif Menyambut Tamu Ar-Rahman” di bandara serta miqat Qarnul Manazil dan Wadi Muhrim, dan inisiatif “Rasid+” untuk mencegah daging hadyu/kurban dari Masya’ir masuk ke restoran Thaif.',
      'Pada akhir 2026 meluncurkan sistem penilaian kinerja kepala baladiyah oleh warga dan aplikasi pemilihan ketua profesi & kerajinan.',
    ],
    duties: ['Kebersihan, kesehatan lingkungan & pengawasan restoran/hotel', 'Jalan, penerangan & taman kota', 'Layanan kota di bandara dan dua miqat saat musim haji'],
    sources: ['Sabq (Mei, Jun, Jul, Nov 2026)', 'Al-Madina (Okt 2026)'],
  },
];
export interface Campus {
  id: string;
  city: ZCity;
  name: string;
  arabic: string;
  type: string;
  founded: string;
  summary: string;
  profile: string[];
  highlights?: string[];
  /** Titik lokasi [lintang, bujur], diverifikasi dari Google Maps. */
  coords: [number, number];
  /** Keterangan alamat singkat. */
  area: string;
  website?: string;
  sources: string[];
}

export const CAMPUSES: Campus[] = [
  // ===================== MAKKAH =====================
  {
    id: 'uqu',
    city: 'makkah',
    name: 'Universitas Umm Al-Qura',
    arabic: 'جامعة أم القرى',
    type: 'Universitas negeri',
    founded: '1369 H / 1949 (Kulliyah Syariah) · 1401 H / 1981 (universitas)',
    summary: 'Universitas tertua di Arab Saudi; berawal dari Kulliyah Syariah Makkah, lembaga pendidikan tinggi modern pertama di Kerajaan.',
    profile: [
      'Raja Abdulaziz memerintahkan pendirian Kulliyah Syariah di Makkah pada 1369 H, lembaga pendidikan tinggi pertama di Arab Saudi dan menjadi inti universitas ini.',
      'Sempat menjadi cabang Universitas King Abdulaziz (1391–1401 H), lalu resmi berdiri sebagai Universitas Umm Al-Qura pada 1401 H/1981.',
      'Memiliki tiga kampus di Makkah: Al-‘Aziziyah, Az-Zahir, dan kampus utama Al-‘Abdiyah yang dibangun Raja Fahd (1406 H) dekat Padang Arafah; serta cabang di Al-Qunfudzah, Al-Laits, Al-Jumum, dan Adham.',
      'Fakultasnya mencakup syariah dan studi Islam, dakwah dan ushuluddin, kehakiman, ekonomi Islam, kedokteran, kedokteran gigi, farmasi, teknik, komputer, dan sains.',
    ],
    highlights: [
      'Institut Penjaga Dua Masjid Suci untuk Riset Haji dan Umrah',
      'Kursi Raja Salman untuk Kajian Sejarah Makkah',
      'Menerima mahasiswa internasional melalui program beasiswa',
    ],
    coords: [21.3315912, 39.9502192],
    area: 'Kampus utama Al-‘Abdiyah, Makkah',
    website: 'https://uqu.edu.sa',
    sources: ['uqu.edu.sa (About Us)', 'Saudipedia: Jami’ah Umm Al-Qura', 'Al-Watan'],
  },
  {
    id: 'kulliyah-haram',
    city: 'makkah',
    name: 'Kulliyah & Ma’had Al-Haram Al-Makki',
    arabic: 'كلية ومعهد الحرم المكي الشريف',
    type: 'Kulliyah & ma’had syar’i di dalam Masjidil Haram',
    founded: 'Ma’had 1385 H / 1965 · Kulliyah 1436 H / 2015',
    summary: 'Lembaga ilmu syar’i yang belajar langsung di dalam Masjidil Haram, menghidupkan tradisi halaqah di sekitar Ka’bah.',
    profile: [
      'Didirikan atas usulan Syaikh Abdullah bin Humaid, Kepala Umum Pengawasan Keagamaan Masjidil Haram saat itu, kepada Raja Faisal pada 1385 H/1965, sebagai pusat pendidikan bagi penuntut ilmu dari seluruh dunia.',
      'Jenjang menengah (mutawassithah dan tsanawiyah) belajar di ma’had; “Al-Qism Al-‘Ali” (1423 H) dikembangkan menjadi Kulliyah Al-Haram Al-Makki pada 1436 H/2015.',
      'Halaqahnya berada di area perluasan Raja Fahd di Masjidil Haram.',
      'Kini di bawah naungan Kepresidenan Urusan Keagamaan Haramain.',
    ],
    highlights: [
      'Lebih dari 5.000 lulusan sejak berdiri',
      'Mahasiswa ikut menerjemahkan khutbah dan pelajaran ke lebih dari 20 bahasa',
      'Syarat masuk kulliyah: ijazah SMA atau sederajat dengan nilai minimal 85%, lulus tes dan wawancara',
    ],
    coords: [21.422487, 39.826206],
    area: 'Di dalam Masjidil Haram, Makkah',
    sources: ['Saudipedia: Ma’had & Kulliyah Al-Haram Al-Makki', 'Al-Yaum', 'Al-Madina (2023)'],
  },
  {
    id: 'darulhadits-makkah',
    city: 'makkah',
    name: 'Dar Al-Hadits Al-Khairiyyah',
    arabic: 'دار الحديث الخيرية',
    type: 'Madrasah & kulliyah hadits (yayasan)',
    founded: '1352 H',
    summary: 'Madrasah hadits bersejarah di Makkah dengan jenjang dasar hingga kulliyah, berfokus pada Sunnah dan ilmu-ilmunya.',
    profile: [
      'Berdiri pada 1352 H dan memberikan pemahaman mendalam tentang Sunnah dan ilmu-ilmunya, di samping seluruh cabang ilmu syariah.',
      'Terdiri atas empat jenjang: ibtidaiyah, mutawassithah, tsanawiyah, dan kulliyah.',
      'Kurikulum tingkat lanjut mengkaji kitab-kitab induk hadits seperti Shahih Al-Bukhari, Shahih Muslim, Sunan Abu Dawud, At-Tirmidzi, An-Nasa’i, dan Ibnu Majah.',
      'Setiap jenjang mewajibkan hafalan tiga juz Al-Qur’an per tahun.',
    ],
    coords: [21.3602947, 39.8817875],
    area: 'Jalan Jabal Tsaur, Makkah',
    sources: ['bakkah.net: Dar Al-Hadeeth Al-Khayriyyah Makkah'],
  },

  // ===================== MADINAH =====================
  {
    id: 'iu',
    city: 'madinah',
    name: 'Universitas Islam Madinah',
    arabic: 'الجامعة الإسلامية بالمدينة المنورة',
    type: 'Universitas negeri',
    founded: '25 Rabi’ul Awwal 1381 H / 1961',
    summary: '“Universitas yang mataharinya tak pernah terbenam”: mahasiswanya datang dari ratusan negara, sebagian besar dengan beasiswa penuh.',
    profile: [
      'Didirikan dengan Keputusan Kerajaan No. 11 tanggal 25/3/1381 H pada masa Raja Saud, sebagai hadiah Kerajaan Saudi untuk dunia Islam.',
      'Perkuliahan dimulai di Kulliyah Syariah dengan 85 mahasiswa.',
      'Kini memiliki sembilan kulliyah: Syariah, Al-Qur’an, Hadits, Dakwah & Ushuluddin, Bahasa Arab, serta kulliyah sains, teknik, komputer, dan ekonomi Islam.',
      'Mahasiswa internasional penerima beasiswa mendapat pembebasan biaya, tunjangan bulanan, asrama, dan tiket.',
    ],
    highlights: [
      'Sekitar 22.000 mahasiswa',
      'Ma’had bahasa Arab untuk non-Arab sebagai gerbang studi lanjut',
      'Pusat Khidmat As-Sunnah wa As-Sirah An-Nabawiyyah',
    ],
    coords: [24.482062, 39.556687],
    area: 'Jalan Abu Bakr Ash-Shiddiq, Hayy Al-Jami’ah, Madinah',
    website: 'https://iu.edu.sa',
    sources: ['iu.edu.sa (Colleges; buku profil universitas)', 'Saudipedia', 'Wikipedia'],
  },
  {
    id: 'taibah',
    city: 'madinah',
    name: 'Universitas Taibah',
    arabic: 'جامعة طيبة',
    type: 'Universitas negeri',
    founded: '1424 H / 10 Juli 2003',
    summary: 'Universitas negeri terbesar di wilayah Madinah, dengan fakultas kesehatan, teknik, komputer, hingga studi Islam.',
    profile: [
      'Didirikan tahun 1424 H/2003 dengan menggabungkan cabang Universitas King Abdulaziz dan Universitas Imam Muhammad bin Saud di Madinah.',
      'Terletak di Jalan Pangeran Nayef bin Abdulaziz (Jalan Universitas), Madinah.',
      'Dimulai dengan 7 kulliyah, lalu berkembang menjadi 28 kulliyah dan satu ma’had pada tahun akademik 1434–1435 H.',
      'Memiliki cabang di Yanbu, Al-‘Ula, Badr, Al-Mahd, Khaibar, dan Al-Hanakiyah.',
    ],
    highlights: [
      'Jumlah mahasiswa tumbuh dari 7.761 (1424–1425 H) menjadi 69.210 (1439–1440 H)',
      'Pusat riset haji & umrah dan riset kurma',
      'Fakultas kedokteran, kedokteran gigi, farmasi, dan ilmu kesehatan terapan',
    ],
    coords: [24.4860782, 39.5421798],
    area: 'Jalan Janadah bin Umayyah, Madinah',
    website: 'https://www.taibahu.edu.sa',
    sources: ['Saudipedia: Jami’ah Taibah', 'dirasaabroad', 'wdeftksa'],
  },
  {
    id: 'upm',
    city: 'madinah',
    name: 'Universitas Pangeran Muqrin bin Abdulaziz (UPM)',
    arabic: 'جامعة الأمير مقرن بن عبدالعزيز',
    type: 'Universitas swasta nirlaba',
    founded: '1434 H',
    summary: 'Universitas swasta nirlaba hasil pengembangan Kulliyat Al-Bayan, dengan program terapan yang dibutuhkan pasar kerja.',
    profile: [
      'Universitas swasta nirlaba di Madinah yang menawarkan 12 program sarjana melalui tiga kulliyah.',
      'Berasal dari Kulliyat Al-Bayan yang diubah menjadi universitas atas persetujuan Raja Salman; tanahnya diwakafkan Pangeran Muqrin bin Abdulaziz.',
      'Kulliyah Teknik membuka jurusan arsitektur, teknik elektro, desain interior, dan teknik sipil.',
      'Bermitra dengan Pennsylvania State University dan Ecole hôtelière de Lausanne (Swiss) untuk program manajemen perhotelan.',
    ],
    coords: [24.4800989, 39.7100656],
    area: 'Al-‘Aqul, Madinah',
    website: 'https://www.upm.edu.sa',
    sources: ['Saudipedia: Jami’ah Al-Amir Muqrin', 'Okaz', 'Al-Madina'],
  },
  {
    id: 'kulliyah-nabawi',
    city: 'madinah',
    name: 'Kulliyah & Ma’had Masjid Nabawi',
    arabic: 'كلية ومعهد المسجد النبوي الشريف',
    type: 'Kulliyah & ma’had syar’i di dalam Masjid Nabawi',
    founded: 'Ma’had 1423 H / 2002 · Kulliyah 2015',
    summary: 'Belajar ilmu syar’i di halaqah pagi Masjid Nabawi, meneruskan tradisi Masjid Nabawi sebagai “universitas pertama dalam Islam”.',
    profile: [
      'Ma’had dibuka tahun 1423 H/2002 untuk jenjang mutawassithah dan tsanawiyah, tanpa batasan usia bagi lulusan ibtidaiyah, dengan halaqah ilmu pagi yang teratur di Masjid Nabawi.',
      'Siswanya sekitar 1.000 orang dari 50 negara di Eropa, Afrika, Asia, dan Amerika, dengan 42 pengajar; tersedia bagian putri dan pembelajaran daring.',
      'Kulliyah Masjid Nabawi diresmikan tahun 2015 oleh Amir Madinah saat itu, Pangeran Faisal bin Salman; jenjang tingginya disetarakan secara akademik.',
      'Pendaftaran dibuka untuk warga Saudi dan non-Saudi yang memiliki iqamah resmi.',
    ],
    coords: [24.467215, 39.610885],
    area: 'Di dalam Masjid Nabawi, Madinah',
    sources: ['Saudipedia: Ma’had Al-Masjid An-Nabawi', 'Al-Jazirah (2015)', 'Sabq (2025)'],
  },
  {
    id: 'darulhadits-madinah',
    city: 'madinah',
    name: 'Dar Al-Hadits Al-Madaniyyah',
    arabic: 'دار الحديث المدنية',
    type: 'Madrasah hadits (mutawassithah & tsanawiyah)',
    founded: '1350 H / 1931',
    summary: 'Madrasah hadits bersejarah di Madinah yang didirikan Syaikh Ahmad bin Muhammad Ad-Dihlawi.',
    profile: [
      'Didirikan tahun 1350 H oleh Syaikh Ahmad bin Muhammad Ad-Dihlawi beserta perpustakaannya, untuk mengajarkan ilmu Al-Qur’an, Sunnah, dan ilmu syar’i pendukungnya.',
      'Sejak 1364 H menjadi madrasah jenjang ibtidaiyah dan mutawassithah dengan bagian khusus pengajaran Sunnah; mendapat anggaran pemerintah sejak 1377 H.',
      'Kini membuka pendaftaran jenjang mutawassithah dan tsanawiyah, memadukan ilmu syar’i dan pelajaran akademik, serta memberikan tunjangan bulanan bagi siswa.',
    ],
    coords: [24.487938, 39.601937],
    area: 'Jalan Abu Laila Al-Kindi, Hayy Ar-Rayah, Madinah',
    sources: ['Areq: Dar Al-Hadits Al-Madaniyyah', 'Sabq (pendaftaran 1447 H)'],
  },

  // ===================== THAIF =====================
  {
    id: 'taif-university',
    city: 'taif',
    name: 'Universitas Thaif',
    arabic: 'جامعة الطائف',
    type: 'Universitas negeri',
    founded: '1424 H / 2003–2004 (universitas mandiri)',
    summary: 'Universitas negeri di Thaif yang berkembang dari fakultas-fakultas cabang King Abdulaziz University dan Umm Al-Qura, kini salah satu universitas besar di Wilayah Makkah.',
    profile: [
      'Sebelum berdiri sendiri, fakultas-fakultasnya di Thaif merupakan bagian dari King Abdulaziz University dan Universitas Umm Al-Qura; resmi menjadi universitas mandiri pada 1424 H.',
      'Kampus utamanya berada di Al-Hawiyah, di utara Thaif di jalan menuju bandara; kampus baru yang luas dibangun di As-Sudaid sebagai bagian dari proyek “Thaif Baru”.',
      'Memiliki sekitar 38 ribu mahasiswa (data Times Higher Education 2026) dengan fakultas kedokteran, farmasi, teknik, komputer, sains, syariah, bahasa Arab, pendidikan, dan lainnya, serta cabang di beberapa muhafazah sekitar.',
      'Dipimpin Prof. Dr. Yousef bin Abdo Asiri sejak Juli 2020, sebelumnya Wakil Rektor King Saud University.',
    ],
    highlights: ['Peringkat 601–800 dunia dalam THE World University Rankings 2026', 'Program pengayaan Mawhiba untuk siswa berbakat (kedokteran, AI, sains data)'],
    coords: [21.4322047, 40.4960541],
    area: 'Kampus utama Al-Hawiyah, utara Thaif (±85 km dari Makkah)',
    website: 'https://www.tu.edu.sa',
    sources: ['tu.edu.sa', 'Times Higher Education (2026)', 'Furas/MOMAH (2026)', 'Manhom (profil rektor)', 'Arab News'],
  },
];

export const mapsLink = ([lat, lng]: [number, number]) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
