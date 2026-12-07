/**
 * Museum & pameran di Makkah, Madinah, dan Thaif.
 * Koordinat dicek di Google Maps (Desember 2026). Harga tiket & jam buka dari situs resmi,
 * Visit Saudi, kantor berita SPA, dan penjual tiket resmi (Platinumlist/Seyaha) per 2026 —
 * dapat berubah sewaktu-waktu, terutama saat Ramadan dan musim haji.
 */
import type { ZCity } from '../lib/zcity';

export interface Museum {
  id: string;
  city: ZCity;
  name: string;
  arabic: string;
  type: string;
  /** Ringkasan satu-dua kalimat. */
  summary: string;
  profile: string[];
  highlights?: string[];
  area: string;
  coords: [number, number];
  /** Tiket: free = gratis. */
  ticket: { free: boolean; text: string };
  hours: string;
  /** Catatan penting: reservasi, khusus Muslim, dll. */
  notes?: string[];
  /** Status khusus, mis. sedang direnovasi. */
  status?: string;
  website?: string;
  sources: string[];
}

export const MUSEUM_UPDATED = 'Desember 2026';

export const MUSEUMS: Museum[] = [
  // ---------------- MAKKAH ----------------
  {
    id: 'arsitektur-haramain',
    city: 'makkah',
    name: 'Museum Arsitektur Dua Masjid Suci',
    arabic: 'معرض عمارة الحرمين الشريفين',
    type: 'Museum sejarah',
    summary: 'Koleksi peninggalan asli Masjidil Haram dan Masjid Nabawi, dari tiang kayu Ka’bah hingga pintu lama Ka’bah.',
    profile: [
      'Dibuka pada 25 Syawal 1420 H dan dikelola oleh Otoritas Umum Urusan Masjidil Haram dan Masjid Nabawi.',
      'Menempati bangunan sekitar 1.200 m² di kawasan Umm al-Jud, bersebelahan dengan Kompleks Kiswah Ka’bah; telah direnovasi dengan tata pamer modern.',
      'Terdiri atas tujuh aula: aula penerimaan, Masjidil Haram, Ka’bah, fotografi, manuskrip, Masjid Nabawi, dan Zamzam.',
    ],
    highlights: [
      'Tiang kayu Ka’bah dari masa Abdullah bin Az-Zubair (sekitar 65 H)',
      'Pintu lama Ka’bah dan contoh kiswah',
      'Tangga kayu jati Ka’bah buatan 1825 M dan kepala mimbar kuningan masa Sultan Sulaiman',
      'Salinan Mushaf Utsmani dan maket kedua masjid suci',
    ],
    area: 'Umm al-Jud, Jalan Lama Makkah–Jeddah (±10 km dari Masjidil Haram), sebelah Kompleks Kiswah',
    coords: [21.433788, 39.754359],
    ticket: { free: true, text: 'Gratis' },
    hours: 'Setiap hari, sekitar pukul 10.00–01.30 (jadwal Februari 2026). Jam bisa berbeda saat Ramadan & musim haji.',
    notes: ['Bisa digabung dengan kunjungan ke Kompleks Kiswah yang bersebelahan.'],
    sources: ['SPA / Asharq Al-Awsat (Feb 2026)', 'Arab News', 'Saudi PEP (Jan 2026)', 'Madain Project'],
  },
  {
    id: 'kiswah',
    city: 'makkah',
    name: 'Kompleks Raja Abdulaziz untuk Kiswah Ka’bah',
    arabic: 'مجمع الملك عبدالعزيز لكسوة الكعبة المشرفة',
    type: 'Kompleks pembuatan kiswah',
    summary: 'Tempat kain penutup Ka’bah ditenun dan disulam benang emas setiap tahun. Pengunjung bisa melihat prosesnya langsung.',
    profile: [
      'Raja Abdulaziz memerintahkan pendirian pabrik khusus kiswah pada 1346 H; gedung yang diperbarui dibuka pada 1397 H.',
      'Kini bernama Kompleks Raja Abdulaziz untuk Kiswah Ka’bah dan berada di bawah Otoritas Umum Urusan Masjidil Haram dan Masjid Nabawi.',
      'Selain kiswah luar Ka’bah, kompleks ini juga membuat kiswah bagian dalam Ka’bah dan penutup Kamar Nabi ﷺ.',
    ],
    highlights: ['Bagian tenun mesin dan tenun tangan', 'Penyulaman ayat Al-Qur’an dengan benang berlapis emas dan perak', 'Penjelasan sejarah kiswah dari masa ke masa'],
    area: 'Umm al-Jud, Jalan Lama Makkah–Jeddah, bersebelahan dengan Museum Arsitektur Dua Masjid Suci',
    coords: [21.434688, 39.756937],
    ticket: { free: true, text: 'Gratis, wajib reservasi' },
    hours: 'Senin–Kamis, 08.00–11.00',
    notes: ['Reservasi wajib dan kuota terbatas (pemesanan lewat QR/tautan resmi kompleks).', 'Khusus Muslim.'],
    sources: ['Visit Saudi', 'Discover Makkah (Royal Commission for Makkah)', 'Arab News'],
  },
  {
    id: 'pameran-wahyu',
    city: 'makkah',
    name: 'Pameran Wahyu — Hira Cultural District',
    arabic: 'معرض الوحي',
    type: 'Pameran interaktif',
    summary: 'Pameran interaktif tentang kisah turunnya wahyu pertama kepada Nabi ﷺ di Gua Hira, di kaki Jabal Nur.',
    profile: [
      'Bagian dari Hira Cultural District (±67.000 m²) di kaki Jabal Nur, yang dikembangkan Komisi Kerajaan untuk Kota Makkah dan Tempat-tempat Suci.',
      'Menghadirkan rekonstruksi imersif Gua Hira dan perjalanan kisah wahyu dengan teknologi visual.',
      'Kawasan Hira juga memiliki jalur pendakian ke Gua Hira, perpustakaan budaya, Museum Kopi Saudi, dan taman.',
    ],
    area: 'Hira Cultural District, kaki Jabal Nur (Gua Hira), timur laut Masjidil Haram',
    coords: [21.456187, 39.869062],
    ticket: { free: false, text: 'SAR 30' },
    hours: 'Buka 24 jam, kecuali Jumat tutup pukul 07.00–15.30 (jadwal Juni 2026)',
    notes: ['Masuk kawasan Hira gratis; tiket hanya untuk pameran.', 'Khusus Muslim.'],
    website: 'http://hiradistrict.com/',
    sources: ['Saudi PEP (Jun 2026)', 'Visit Saudi', 'Gulf News', 'Seyaha (penjual tiket resmi)'],
  },
  {
    id: 'museum-quran-makkah',
    city: 'makkah',
    name: 'Museum Al-Qur’an Makkah',
    arabic: 'متحف القرآن الكريم',
    type: 'Museum',
    summary: 'Museum pertama di Makkah yang khusus menampilkan sejarah penulisan dan pemeliharaan Al-Qur’an, dengan manuskrip langka.',
    profile: [
      'Diresmikan oleh Wakil Gubernur Makkah, Pangeran Saud bin Mish’al, pada Maret 2025 di Hira Cultural District.',
      'Menampilkan sejarah pengumpulan dan penulisan mushaf dari masa ke masa dengan teknologi modern.',
    ],
    highlights: ['Manuskrip dan salinan bersejarah Al-Qur’an (sebagian asli, sebagian replika)', 'Film edukasi tentang sejarah Al-Qur’an', 'Artefak langka seputar penulisan mushaf'],
    area: 'Hira Cultural District, kaki Jabal Nur — satu kawasan dengan Pameran Wahyu',
    coords: [21.456187, 39.869062],
    ticket: { free: false, text: 'Sekitar SAR 30' },
    hours: 'Buka 24 jam, kecuali Jumat tutup pukul 07.00–15.30 (jadwal Juni 2026)',
    notes: ['Khusus Muslim.', 'Bisa dikunjungi sekaligus dengan Pameran Wahyu.'],
    website: 'http://hiradistrict.com/',
    sources: ['Saudi Gazette (Mar 2025)', 'Arab News', 'Saudi PEP (Jun 2026)', 'Visit Saudi'],
  },
  {
    id: 'sirah-makkah',
    city: 'makkah',
    name: 'Museum Internasional Sirah Nabawiyah — Makkah',
    arabic: 'المعرض والمتحف الدولي للسيرة النبوية والحضارة الإسلامية',
    type: 'Museum interaktif',
    summary: 'Perjalanan interaktif kehidupan Nabi ﷺ dengan lebih dari 30 paviliun dan 200 tampilan digital, di Menara Jam dekat Masjidil Haram.',
    profile: [
      'Diresmikan oleh Wakil Gubernur Makkah, Pangeran Saud bin Mish’al, di Menara Jam Makkah (Wakaf Raja Abdulaziz).',
      'Berada di bawah pengawasan Rabithah Alam Islami (Liga Muslim Dunia).',
      'Memiliki lebih dari 30 paviliun pengetahuan dan 200 tampilan interaktif dalam tujuh bahasa.',
    ],
    highlights: ['Replika rute hijrah', 'Paviliun pengobatan Nabawi', 'Gambaran Kamar Nabi ﷺ'],
    area: 'Menara Jam (Abraj Al-Bait), lantai P2 — persis di depan Masjidil Haram',
    coords: [21.418889, 39.826389],
    ticket: { free: false, text: 'Mulai SAR 70 · anak di bawah 7 tahun gratis' },
    hours: 'Setiap hari, umumnya 08.00–22.30 (Visit Saudi). Jadwal bisa berubah saat musim ramai.',
    notes: ['Rombongan masuk per bahasa; antrean bisa 20–50 menit.'],
    sources: ['Visit Saudi', 'Saudi PEP (Mei 2026)', 'Platinumlist (penjual tiket resmi)'],
  },
  {
    id: 'menara-jam',
    city: 'makkah',
    name: 'Museum Menara Jam Makkah',
    arabic: 'متحف برج ساعة مكة',
    type: 'Museum sains & astronomi',
    summary: 'Museum di puncak Menara Jam tentang astronomi, ilmu waktu, dan sejarah Menara Jam, dengan balkon yang menghadap Masjidil Haram.',
    profile: [
      'Menempati empat lantai teratas Menara Jam Abraj Al-Bait dan dikelola oleh Misk Foundation; dibuka pada 2019.',
      'Kunjungan dimulai dari museum sains antariksa, lalu ke bagian mekanisme jam dan sejarah penentuan waktu dalam Islam.',
    ],
    highlights: ['Galeri astronomi dan tata surya', 'Mekanisme jam raksasa', 'Balkon pandang ke Masjidil Haram (tergantung paket tiket)'],
    area: 'Puncak Menara Jam (Abraj Al-Bait), di depan Masjidil Haram',
    coords: [21.418889, 39.826389],
    ticket: { free: false, text: 'Reguler SAR 150 · VIP SAR 300' },
    hours: 'Sabtu–Kamis 09.00–22.00 · Jumat mulai 14.00',
    notes: ['Khusus Muslim.', 'Tas besar, makanan, dan minuman tidak boleh dibawa masuk.', 'Masuk lewat pintu utama Menara Jam, naik lift ke lantai museum.'],
    sources: ['Jarir Tickets (harga)', 'Klook', 'Expedia/Seyaha (jam buka)'],
  },

  // ---------------- MADINAH ----------------
  {
    id: 'sirah-madinah',
    city: 'madinah',
    name: 'Pameran & Museum Internasional Sirah Nabawiyah dan Peradaban Islam',
    arabic: 'المعرض والمتحف الدولي للسيرة النبوية والحضارة الإسلامية',
    type: 'Museum interaktif',
    summary: 'Perjalanan 35–40 menit menyusuri sirah Nabi ﷺ dengan layar interaktif, maket, dan ruang imersif — tepat di selatan Masjid Nabawi.',
    profile: [
      'Menyajikan kehidupan Nabi ﷺ dan sejarah peradaban Islam dengan teknologi multimedia dan tampilan 3D.',
      'Tur dipandu per bahasa (termasuk Inggris dan Urdu); tersedia penjelasan dalam tujuh bahasa.',
    ],
    highlights: ['Maket Madinah dan Masjid Nabawi di masa Nabi ﷺ', 'Kisah hijrah ke Madinah', 'Ruang imersif dan layar interaktif'],
    area: 'Jl. Abu Ayyub Al-Anshari, halaman selatan Masjid Nabawi',
    coords: [24.465812, 39.609313],
    ticket: { free: false, text: 'SAR 40 · anak di bawah 7 tahun gratis' },
    hours: 'Hari biasa 07.30–23.00 · Jumat 13.00–23.00',
    notes: ['Masuk per kelompok bahasa; waktu tunggu bisa sampai 30 menit.', 'Dilarang memotret di sebagian area.'],
    website: 'https://ethaf.com/',
    sources: ['Visit Saudi', 'Platinumlist (penjual tiket resmi)', 'Seyaha'],
  },
  {
    id: 'arsitektur-nabawi',
    city: 'madinah',
    name: 'Pameran Arsitektur Masjid Nabawi',
    arabic: 'معرض عمارة المسجد النبوي',
    type: 'Pameran',
    summary: 'Sejarah pembangunan dan perluasan Masjid Nabawi sejak masa Nabi ﷺ hingga sekarang, lengkap dengan benda-benda asli masjid.',
    profile: [
      'Diselenggarakan oleh Badan Urusan Masjid Nabawi dan diresmikan oleh Gubernur Madinah saat itu, Pangeran Faisal bin Salman, pada 2022.',
      'Menempati area sekitar 2.200 m² di halaman selatan Masjid Nabawi.',
      'Menampilkan perkembangan mimbar, mihrab, pintu, menara, dan kubah dengan layar interaktif serta film.',
    ],
    highlights: ['Benda asli dari bagian-bagian lama Masjid Nabawi', 'Maket tahapan perluasan masjid', 'Penjelasan dalam beberapa bahasa'],
    area: 'Halaman selatan Masjid Nabawi, berhadapan dengan pintu keluar 308–309',
    coords: [24.465812, 39.608563],
    ticket: { free: true, text: 'Gratis' },
    hours: 'Umumnya buka mulai pukul 10.00; jam dapat berubah',
    notes: ['Kunjungan singkat, sekitar 15–30 menit — cocok sambil menunggu waktu shalat.'],
    sources: ['Arab News', 'Saudi Gazette (Jun 2025)', 'Saudi PEP (Jan 2026)', 'Saudipedia'],
  },
  {
    id: 'safiyyah',
    city: 'madinah',
    name: 'As-Safiyyah Museum & Park',
    arabic: 'متحف وبستان الصافية',
    type: 'Museum & taman',
    summary: 'Taman budaya ±200 m dari Masjid Nabawi dengan Museum Kisah Penciptaan di lantai bawah tanah.',
    profile: [
      'Diresmikan oleh Gubernur Madinah, Pangeran Salman bin Sultan, pada 19 Maret 2024; dikembangkan oleh Otoritas Pengembangan Wilayah Madinah.',
      'Kawasan seluas ±4.400 m² berisi museum, taman, aliran air, toko, dan restoran.',
      'Museum Kisah Penciptaan mengajak pengunjung menelusuri kisah sebelum penciptaan, penciptaan alam, hingga sesudahnya, dalam tur berpemandu 35–45 menit.',
    ],
    area: 'Selatan Masjid Nabawi, di Jl. Lingkar Pertama (King Faisal), sebelah Hotel Pullman Zamzam',
    coords: [24.4635609, 39.6110434],
    ticket: { free: false, text: 'Taman gratis · museum SAR 30' },
    hours: 'Sabtu–Kamis 07.30–23.30 · Jumat 13.00–24.00 (tur terakhir ±1 jam sebelum tutup)',
    sources: ['Saudi Gazette (Mar 2024)', 'Visit Saudi', 'Seyaha (penjual tiket resmi)'],
  },
  {
    id: 'dar-madinah',
    city: 'madinah',
    name: 'Museum Dar Al-Madinah',
    arabic: 'متحف دار المدينة',
    type: 'Museum sejarah',
    summary: 'Museum swasta tentang sejarah kota Madinah, terkenal dengan maket-maket buatan tangan dan pemandu multibahasa.',
    profile: [
      'Museum swasta pertama dan terbesar yang khusus membahas sejarah dan warisan Madinah.',
      'Aula-aulanya mencakup warisan Madinah, Madinah di masa Nabi ﷺ, kaum Muhajirin, hingga Madinah di masa Raja Abdulaziz.',
      'Pengunjung dipandu oleh pemandu yang menjelaskan sirah dari kelahiran hingga wafat Nabi ﷺ.',
    ],
    highlights: ['Maket Masjid Nabawi dan kota Madinah dari berbagai era', 'Diorama perang-perang di sekitar Madinah', 'Tur berbahasa Inggris dan bahasa lain'],
    area: 'Knowledge Economic City, dekat Stasiun Kereta Haramain Madinah (±8 km dari Masjid Nabawi)',
    coords: [24.477187, 39.687812],
    ticket: { free: false, text: 'Dewasa SAR 25 · anak SAR 15' },
    hours: 'Sabtu–Kamis, mulai sekitar 11.00 hingga sore · Jumat tutup. Sebaiknya hubungi museum sebelum datang.',
    sources: ['Arab News', 'Islamic Landmarks', 'Bayut', 'Google Maps'],
  },
  {
    id: 'percetakan-quran',
    city: 'madinah',
    name: 'Kompleks Percetakan Al-Qur’an Raja Fahd',
    arabic: 'مجمع الملك فهد لطباعة المصحف الشريف',
    type: 'Kompleks percetakan',
    summary: 'Percetakan mushaf terbesar di dunia. Pengunjung melihat tahapan pencetakan Al-Qur’an dan biasanya pulang membawa mushaf hadiah.',
    profile: [
      'Didirikan di Madinah pada 1984 sebagai pusat utama pencetakan Al-Qur’an di Arab Saudi.',
      'Mencetak mushaf, terjemahan makna Al-Qur’an ke berbagai bahasa, dan rekaman audio; ratusan juta eksemplar telah didistribusikan.',
    ],
    highlights: ['Tahapan cetak, jilid, dan pemeriksaan mushaf', 'Contoh manuskrip dan terbitan kompleks', 'Mushaf hadiah untuk pengunjung'],
    area: 'Jalan Tabuk, kawasan An-Nakhil, barat laut Madinah',
    coords: [24.51639, 39.54139],
    ticket: { free: true, text: 'Gratis, reservasi lewat aplikasi' },
    hours: 'Kunjungan pagi hingga sekitar tengah hari, sesuai jadwal reservasi',
    notes: ['Reservasi kunjungan lewat aplikasi resmi “Visit Quran Press in Madinah”.'],
    website: 'https://qurancomplex.gov.sa/',
    sources: ['Visit Madinah', 'Saudi Gazette', 'Wikipedia'],
  },
  {
    id: 'kereta-hijaz',
    city: 'madinah',
    name: 'Museum Madinah & Museum Kereta Api Hijaz',
    arabic: 'متحف المدينة المنورة ومتحف سكة حديد الحجاز',
    type: 'Museum sejarah',
    status: 'Sedang direnovasi (2026)',
    summary: 'Bekas stasiun terakhir Kereta Api Hijaz (1908) yang diubah menjadi museum sejarah Madinah dan museum kereta api.',
    profile: [
      'Stasiun Kereta Api Hijaz dibangun pada 1908 sebagai pemberhentian terakhir jalur Damaskus–Madinah.',
      'Sejak 1983 dialihfungsikan menjadi Museum Madinah, dan Museum Kereta Api Hijaz dibuka di kompleks yang sama pada 2006.',
      'Per 2026 museum ini dilaporkan tutup sementara untuk renovasi — kompleks bersejarahnya tetap bisa dilihat dari luar.',
    ],
    area: 'Kawasan Al-Anbariyah, Jl. Umar bin Khattab, ±1 km barat daya Masjid Nabawi',
    coords: [24.4619427, 39.6009934],
    ticket: { free: false, text: 'Belum dibuka kembali' },
    hours: 'Tutup sementara',
    sources: ['Wikipedia (2026)', 'Visit Madinah'],
  },
  // ---------------- THAIF ----------------
  {
    id: 'istana-syubra',
    city: 'taif',
    name: 'Istana Syubra (Museum Thaif)',
    arabic: 'قصر شبرا التاريخي',
    type: 'Istana bersejarah & museum regional',
    status: 'Sering dilaporkan tutup (2026)',
    summary: 'Istana empat lantai bergaya Utsmani dari awal abad ke-20 yang pernah menjadi kediaman Raja Abdulaziz dan Raja Faisal di Thaif, lalu dijadikan museum regional.',
    profile: [
      'Dibangun pada 1905–1907 oleh Syarif Ali bin Abdullah bin ‘Aun Pasya; salah satu dari tiga istana yang ia bangun di Thaif.',
      'Raja Abdulaziz dan Raja Faisal tinggal di istana ini setiap kali berada di Thaif; istana ini juga pernah menjadi kantor Putra Mahkota Sultan.',
      'Terdiri atas empat lantai dan ruang bawah tanah dengan empat fasad serupa, jendela dan balkon kayu berukir (rawasyin), serta marmer Carrara dari Italia. Sejak 1995 ruang-ruangnya menjadi aula museum di bawah Kementerian Kebudayaan.',
      'Koleksinya mencakup artefak arkeologi, kerajinan rakyat, foto sejarah, dan mushaf kuno; museum juga dibuka khusus pada musim libur seperti Iduladha.',
    ],
    highlights: ['Arsitektur Utsmani–Hijazi dengan rawasyin kayu', 'Mushaf kuno dan artefak sejarah Thaif', 'Bisa dikunjungi bersama kawasan kota lama dan Masjid Ibnu Abbas (±2 km)'],
    area: 'Jalan Syubra, Al-‘Aziziyah, Thaif',
    coords: [21.2862222, 40.4150467],
    ticket: { free: false, text: 'Belum ada info tiket resmi' },
    hours: 'Tidak tetap — sejumlah pengunjung pada 2026 mendapati museum tutup dan hanya bisa melihat dari luar.',
    notes: ['Cek pengumuman Kementerian Kebudayaan/Otoritas Museum sebelum berangkat; bangunannya tetap bisa dinikmati dari luar.'],
    sources: ['Saudipedia: The Historical Shubra Palace', 'Arab News (2022, 2023)', 'Amlak (Iduladha)', 'Ulasan Google Maps (Nov–Des 2026)'],
  },
  {
    id: 'souq-ukazh',
    city: 'taif',
    name: 'Souq Ukazh (Desa Budaya & Festival)',
    arabic: 'سوق عكاظ',
    type: 'Situs sejarah & desa budaya',
    summary: 'Lokasi pasar tahunan terbesar bangsa Arab masa jahiliah, kini dibangun desa budaya yang menjadi tuan rumah Festival Souq Ukazh setiap musim panas.',
    profile: [
      'Pasar ini berlangsung tiap tahun pada bulan Dzulqa’dah sebagai ajang dagang, perjanjian antarkabilah, dan perlombaan syair; disebut dalam hadits Ibnu Abbas sebagai salah satu pasar masa jahiliah (HR. Bukhari no. 1770).',
      'Lokasinya diidentifikasi kembali oleh sejarawan Muhammad bin Abdullah bin Bulaihid di pertemuan lembah Syirb dan Al-Ukhaidhir, ±35 km timur laut kota Thaif.',
      'Kini dikelola sebagai festival budaya dengan bazar kerajinan, pertunjukan sejarah, pameran, dan lomba syair; di sekitarnya juga ada Istana Al-Musyrifah dan pahatan batu kuno.',
    ],
    highlights: ['Jalan bersejarah dan tenda pasar ala masa lalu', 'Pameran kerajinan & produk Thaif (madu, mawar)', 'Bisa digabung dengan kunjungan ke ladang mawar Thaif'],
    area: 'Timur laut Thaif, ±35 km dari pusat kota (Jalan Thaif–Riyadh)',
    coords: [21.4738, 40.6461],
    ticket: { free: false, text: 'Bervariasi tiap musim festival' },
    hours: 'Musiman — festival umumnya digelar saat musim panas; di luar musim, area bisa terbatas.',
    notes: ['Jadwal & tiket diumumkan setiap tahun melalui kanal resmi Souq Ukazh/Visit Saudi.', 'Sebagian pertunjukan dapat mengandung musik.'],
    website: 'https://mt.gov.sa/en/Programs-Activities/Programs/Pages/Souk-Okaz.aspx',
    sources: ['Saudipedia: Souk Okaz', 'Islamic Architectural Heritage (2020)', 'Wikipedia', 'Destination KSA'],
  },
];
