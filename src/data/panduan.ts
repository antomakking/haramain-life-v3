/**
 * Artikel panduan (rute /panduan/:slug): menjawab pencarian jamaah di Google.
 *
 * Prinsip isi sama dengan bagian lain Haramain Life: doa & amalan hanya yang berdalil
 * shahih/hasan; bila sebuah amalan populer tidak berdalil, ditulis terus terang.
 * Produk: hanya paket roaming operator Indonesia.
 * Setiap artikel wajib ditinjau isi syar'i-nya sebelum diterbitkan.
 */

export type PBlock =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[] }
  | { t: 'steps'; items: string[] }
  | { t: 'doa'; title: string; arabic?: string; latin?: string; arti: string; ref: string }
  | { t: 'note'; text: string };

export interface Panduan {
  slug: string;
  /** Judul untuk Google & tab browser. */
  title: string;
  /** Judul di halaman. */
  h1: string;
  description: string;
  /** Tanggal terakhir diperbarui (YYYY-MM-DD). */
  updated: string;
  intro: string;
  blocks: PBlock[];
  faq: { q: string; a: string }[];
  related: { to: string; label: string }[];
}

const RABBANA_AR = 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ';
const RABBANA_LATIN = 'Rabbanā ātinā fid-dun-yā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā ‘adzāban-nār';
const RABBANA_ARTI = 'Wahai Rabb kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.';

const SHAFA_AR =
  'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ، أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ • اللَّهُ أَكْبَرُ (٣) • لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ';
const SHAFA_LATIN =
  'Innaṣ-ṣafā wal-marwata min sya‘ā’irillāh, abda’u bimā bada’allāhu bih. Allāhu akbar ×3. Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ‘alā kulli syai’in qadīr, lā ilāha illallāhu waḥdah, anjaza wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah';

const UPDATED = '2026-12-10';

export const PANDUAN_LIST: Panduan[] = [
  // ───────────────────────── Roaming ─────────────────────────
  {
    slug: 'paket-roaming-umroh',
    title: 'Paket Roaming Umroh Telkomsel, Indosat, XL, Tri & by.U: Cara Aktivasi',
    h1: 'Paket Roaming Umroh: Telkomsel, Indosat, XL, Tri & by.U',
    description:
      'Panduan paket roaming umroh untuk Telkomsel, Indosat, XL, Tri, dan by.U: cara memilih kuota, aktivasi di Arab Saudi, cek sisa kuota, dan tips hemat.',
    updated: UPDATED,
    intro:
      'Dengan paket roaming, Anda tetap memakai nomor Indonesia di Arab Saudi: WhatsApp, OTP m-Banking, dan telepon keluarga tetap jalan tanpa ganti kartu. Berikut cara memilih paket dan mengaktifkannya untuk semua operator besar.',
    blocks: [
      { t: 'h', text: 'Kenapa roaming, bukan ganti kartu?' },
      {
        t: 'list',
        items: [
          'Nomor tetap sama, jadi OTP m-Banking dan kode verifikasi aplikasi tetap masuk.',
          'Tidak perlu antre membeli kartu di bandara setelah perjalanan panjang.',
          'Paket bisa diatur aktif sejak tanggal keberangkatan, jadi internet langsung jalan saat mendarat.',
        ],
      },
      { t: 'h', text: 'Berapa kuota yang dibutuhkan?' },
      {
        t: 'p',
        text: 'Untuk umroh 9 sampai 12 hari, pemakaian wajar (WhatsApp, foto, peta, sesekali video call) biasanya cukup dengan 10 sampai 20 GB. Bila sering video call atau mengunggah video, pilih kuota lebih besar. Pastikan masa aktif paket lebih panjang dari lama perjalanan.',
      },
      { t: 'h', text: 'Operator yang didukung' },
      {
        t: 'list',
        items: [
          'Telkomsel: cek sisa kuota di aplikasi MyTelkomsel atau tekan *266*6*1#.',
          'Indosat (IM3): cek sisa kuota di aplikasi myIM3.',
          'XL: cek sisa kuota di aplikasi myXL.',
          'Tri: cek sisa kuota di aplikasi bima+.',
          'by.U: cek sisa kuota di aplikasi by.U.',
        ],
      },
      { t: 'h', text: 'Cara mengaktifkan setibanya di Arab Saudi' },
      {
        t: 'steps',
        items: [
          'Matikan Mode Pesawat. Jika sinyal belum muncul, nyalakan lalu matikan lagi Mode Pesawat, atau mulai ulang HP.',
          'Nyalakan Data Seluler dan Data Roaming. Android: Setelan, Koneksi atau Jaringan seluler, Data roaming. iPhone: Pengaturan, Seluler, Pilihan Data Seluler, Roaming Data.',
          'HP dual SIM: pilih kartu roaming sebagai kartu untuk data seluler.',
          'Tunggu beberapa menit sampai nama jaringan Saudi tampil di layar dan internet tersambung.',
        ],
      },
      { t: 'h', text: 'Tips agar kuota awet' },
      {
        t: 'list',
        items: [
          'Matikan pembaruan aplikasi otomatis dan backup foto/video otomatis lewat data seluler.',
          'Unduh peta offline Makkah dan Madinah sebelum berangkat.',
          'Pakai Wi-Fi hotel untuk video call panjang dan mengunggah video.',
          'Jangan membeli paket roaming lain untuk nomor yang sama selama paket berjalan.',
        ],
      },
      {
        t: 'note',
        text: 'Haramain Life menyediakan paket roaming resmi operator lewat Haramain Connect. Pesan di menu Paket Roaming atau tanyakan lewat WhatsApp.',
      },
    ],
    faq: [
      {
        q: 'Apakah WhatsApp tetap aktif saat roaming?',
        a: 'Ya. Karena nomor tidak berganti, akun WhatsApp dan OTP m-Banking tetap memakai nomor Indonesia Anda.',
      },
      {
        q: 'Kapan paket roaming sebaiknya dibeli?',
        a: 'Sebelum berangkat, beberapa hari sebelum tanggal terbang, agar paket sudah siap saat mendarat.',
      },
      {
        q: 'Berapa GB kuota untuk umroh 12 hari?',
        a: 'Untuk pemakaian wajar, 10 sampai 20 GB umumnya cukup. Pilih lebih besar bila sering video call.',
      },
    ],
    related: [
      { to: '/roaming', label: 'Pesan paket roaming' },
      { to: '/panduan/perlengkapan-umroh', label: 'Checklist perlengkapan umroh' },
      { to: '/darurat', label: 'Nomor darurat di Arab Saudi' },
    ],
  },

  // ───────────────────────── Doa thawaf & sa'i ─────────────────────────
  {
    slug: 'doa-thawaf-dan-sai',
    title: 'Doa Thawaf & Sa’i Putaran 1 sampai 7 Sesuai Sunnah: Arab, Latin & Artinya',
    h1: 'Doa Thawaf dan Sa’i Putaran 1 sampai 7: Mana yang Sesuai Sunnah?',
    description:
      'Adakah doa khusus thawaf dan sa’i putaran 1 sampai 7? Penjelasan berdasarkan hadits shahih, doa yang dicontohkan Nabi ﷺ, dan bacaan di Shafa dan Marwah.',
    updated: UPDATED,
    intro:
      'Banyak buku saku memuat doa berbeda untuk setiap putaran thawaf dan sa’i. Rasulullah ﷺ tidak mengajarkan doa khusus untuk tiap putaran. Yang ada tuntunannya hanya beberapa bacaan di titik tertentu; selebihnya jamaah bebas berdzikir, membaca Al-Qur’an, dan berdoa dengan bahasa sendiri.',
    blocks: [
      { t: 'h', text: 'Bacaan saat thawaf' },
      {
        t: 'doa',
        title: 'Saat melewati Hajar Aswad (setiap putaran)',
        arabic: 'اللَّهُ أَكْبَرُ',
        latin: 'Allāhu akbar',
        arti: 'Allah Mahabesar, sambil berisyarat ke arah Hajar Aswad.',
        ref: 'HR. Bukhari no. 1613',
      },
      {
        t: 'doa',
        title: 'Antara Rukun Yamani dan Hajar Aswad',
        arabic: RABBANA_AR,
        latin: RABBANA_LATIN,
        arti: RABBANA_ARTI,
        ref: 'HR. Abu Dawud no. 1892 (hasan)',
      },
      {
        t: 'p',
        text: 'Di luar dua titik itu, tidak ada doa khusus tiap putaran. Berdzikirlah, membaca Al-Qur’an, dan mintalah apa saja yang Anda butuhkan dalam bahasa yang Anda pahami. Doa yang dipahami lebih mudah dibaca dengan khusyuk daripada membaca buku sambil berjalan di tengah keramaian.',
      },
      { t: 'h', text: 'Bacaan saat sa’i' },
      {
        t: 'doa',
        title: 'Di bukit Shafa dan Marwah',
        arabic: SHAFA_AR,
        latin: SHAFA_LATIN,
        arti: '“Sesungguhnya Shafa dan Marwah termasuk syiar Allah; aku memulai dengan apa yang Allah mulai” (dibaca saat pertama naik Shafa). Lalu menghadap kiblat, bertakbir tiga kali, dan membaca: tiada ilah selain Allah semata, tiada sekutu bagi-Nya, milik-Nya kerajaan dan pujian, Dia Mahakuasa atas segala sesuatu; tiada ilah selain Allah semata, Dia menepati janji-Nya, menolong hamba-Nya, dan mengalahkan pasukan sekutu sendirian. Diulang tiga kali dengan berdoa di antaranya, demikian pula di Marwah.',
        ref: 'HR. Muslim no. 1218',
      },
      {
        t: 'doa',
        title: 'Di antara Shafa dan Marwah (riwayat sahabat)',
        arabic: 'رَبِّ اغْفِرْ وَارْحَمْ، إِنَّكَ أَنْتَ الْأَعَزُّ الْأَكْرَمُ',
        latin: 'Rabbighfir warḥam, innaka antal-a‘azzul-akram',
        arti: 'Wahai Rabbku, ampunilah dan rahmatilah, sesungguhnya Engkau Mahaperkasa lagi Mahamulia.',
        ref: 'Atsar Ibnu Mas’ud dan Ibnu Umar radhiyallahu ‘anhum, riwayat Ibnu Abi Syaibah',
      },
      {
        t: 'p',
        text: 'Laki-laki disunnahkan berlari kecil di antara dua tanda lampu hijau. Selebihnya, sama seperti thawaf: berdzikir dan berdoa bebas.',
      },
      {
        t: 'note',
        text: 'Ringkasnya: tidak mengapa membaca doa dari buku selama isinya baik, asalkan tidak diyakini sebagai doa khusus putaran tertentu dari Nabi ﷺ.',
      },
    ],
    faq: [
      {
        q: 'Apakah ada doa khusus thawaf putaran 1 sampai 7?',
        a: 'Tidak ada doa khusus tiap putaran dari Nabi ﷺ. Yang berdalil: takbir di Hajar Aswad dan “Rabbana atina…” antara Rukun Yamani dan Hajar Aswad.',
      },
      {
        q: 'Apa doa sa’i di lampu hijau?',
        a: 'Tidak ada doa khusus di lampu hijau. Laki-laki berlari kecil di area itu sambil berdzikir; sebagian sahabat membaca “Rabbighfir warham, innaka antal a‘azzul akram”.',
      },
      {
        q: 'Bolehkah berdoa dengan bahasa Indonesia saat thawaf?',
        a: 'Boleh. Di luar bacaan yang dicontohkan, berdoalah sesuai hajat dengan bahasa yang Anda pahami.',
      },
    ],
    related: [
      { to: '/doa/haji-umrah', label: 'Doa haji & umroh lengkap' },
      { to: '/belajar/umrah', label: 'Tata cara umroh langkah demi langkah' },
      { to: '/tren', label: 'Jam sepi thawaf' },
    ],
  },

  // ───────────────────────── Niat umroh ─────────────────────────
  {
    slug: 'niat-umroh',
    title: 'Niat Umroh untuk Diri Sendiri, Perempuan & Badal: Arab, Latin, Artinya',
    h1: 'Niat Umroh: untuk Diri Sendiri, Perempuan, dan Badal',
    description:
      'Lafaz niat umroh sesuai sunnah: untuk diri sendiri, perempuan, dan badal umroh orang tua, lengkap teks Arab, latin, artinya, serta doa syarat (isytirath).',
    updated: UPDATED,
    intro:
      'Niat tempatnya di hati. Saat memulai ihram di miqat, Rasulullah ﷺ dan para sahabat mengucapkan talbiyah yang menyebut ibadahnya. Lafaznya sama untuk laki-laki dan perempuan.',
    blocks: [
      {
        t: 'doa',
        title: 'Niat umroh untuk diri sendiri (laki-laki dan perempuan)',
        arabic: 'لَبَّيْكَ عُمْرَةً',
        latin: 'Labbaika ‘umratan',
        arti: 'Aku penuhi panggilan-Mu untuk berumrah.',
        ref: 'HR. Muslim no. 1251',
      },
      {
        t: 'doa',
        title: 'Niat badal umroh (untuk orang lain)',
        arabic: 'لَبَّيْكَ عَنْ فُلَانٍ',
        latin: 'Labbaika ‘an [sebut nama orang yang dibadalkan]',
        arti: 'Aku penuhi panggilan-Mu atas nama si fulan.',
        ref: 'HR. Abu Dawud no. 1811 (shahih)',
      },
      {
        t: 'p',
        text: 'Syarat orang yang membadalkan: ia sudah menunaikan umroh untuk dirinya sendiri lebih dahulu, sebagaimana dalam hadits yang sama. Badal umroh dilakukan untuk orang yang sudah wafat atau tidak mampu secara fisik.',
      },
      {
        t: 'doa',
        title: 'Doa syarat (bila khawatir terhalang sakit atau haid)',
        arabic: 'اللَّهُمَّ مَحِلِّي حَيْثُ حَبَسْتَنِي',
        latin: 'Allāhumma maḥillī ḥaitsu ḥabastanī',
        arti: 'Ya Allah, tempat tahallulku adalah di mana Engkau menahanku.',
        ref: 'HR. Bukhari no. 5089, Muslim no. 1207',
      },
      { t: 'h', text: 'Setelah niat' },
      {
        t: 'list',
        items: [
          'Perbanyak talbiyah sampai mulai thawaf.',
          'Larangan ihram berlaku sejak niat sampai tahallul.',
          'Perempuan yang haid tetap boleh berihram dan berniat, lalu menunda thawaf sampai suci.',
        ],
      },
    ],
    faq: [
      {
        q: 'Apakah niat umroh perempuan berbeda?',
        a: 'Tidak. Lafaznya sama: “Labbaika ‘umratan”. Perbedaannya ada pada pakaian ihram, bukan pada niat.',
      },
      {
        q: 'Apakah niat harus diucapkan?',
        a: 'Niat tempatnya di hati; yang dicontohkan adalah mengucapkan talbiyah yang menyebut ibadahnya, yaitu “Labbaika ‘umratan”.',
      },
      {
        q: 'Bolehkah umroh untuk orang tua yang sudah meninggal?',
        a: 'Boleh dengan badal umroh, oleh orang yang sudah berumroh untuk dirinya sendiri, dengan niat “Labbaika ‘an [nama]”.',
      },
    ],
    related: [
      { to: '/belajar/umrah', label: 'Tata cara umroh lengkap' },
      { to: '/doa/haji-umrah', label: 'Talbiyah dan doa umroh' },
      { to: '/panduan/doa-thawaf-dan-sai', label: 'Doa thawaf & sa’i' },
    ],
  },

  // ───────────────────────── Raudhah ─────────────────────────
  {
    slug: 'cara-masuk-raudhah-nusuk',
    title: 'Cara Masuk Raudhah dengan Aplikasi Nusuk 2026 (Pria & Wanita)',
    h1: 'Cara Masuk Raudhah dengan Aplikasi Nusuk',
    description:
      'Langkah daftar dan booking izin (tasreh) masuk Raudhah di aplikasi Nusuk untuk jamaah pria dan wanita, aturan terbaru 2026, dan tips agar dapat jadwal.',
    updated: UPDATED,
    intro:
      'Raudhah adalah area di Masjid Nabawi antara rumah Nabi ﷺ dan mimbar beliau. Untuk shalat di sana, setiap jamaah wajib memiliki izin (tasreh) dari aplikasi Nusuk. Sejak musim 1448 H (2026), izin ini diurus oleh jamaah sendiri melalui akun Nusuk atas namanya, bukan lagi didaftarkan kolektif oleh travel.',
    blocks: [
      {
        t: 'doa',
        title: 'Keutamaan Raudhah',
        arabic: 'مَا بَيْنَ بَيْتِي وَمِنْبَرِي رَوْضَةٌ مِنْ رِيَاضِ الْجَنَّةِ',
        latin: 'Mā baina baitī wa minbarī rauḍatun min riyāḍil-jannah',
        arti: 'Antara rumahku dan mimbarku adalah salah satu taman dari taman-taman surga.',
        ref: 'HR. Bukhari no. 1196, Muslim no. 1391',
      },
      { t: 'h', text: 'Membuat akun Nusuk' },
      {
        t: 'steps',
        items: [
          'Unduh aplikasi Nusuk dari Play Store atau App Store.',
          'Pilih pengguna baru, lalu kategori pengunjung (visitor).',
          'Isi nomor visa, paspor, kewarganegaraan, nomor HP, email, dan kata sandi. Akun bisa dibuat setelah visa terbit.',
          'Aktifkan akun dengan kode PIN yang dikirim ke email.',
        ],
      },
      { t: 'h', text: 'Booking izin Raudhah' },
      {
        t: 'steps',
        items: [
          'Masuk ke aplikasi Nusuk.',
          'Pilih menu shalat di Raudhah, lalu kategori pria atau wanita.',
          'Pilih tanggal dan jam yang sesuai dengan jadwal Anda di Madinah.',
          'Tekan tombol untuk menerbitkan izin, lalu simpan kode QR (screenshot dan simpan di galeri).',
          'Datang ke pintu masuk sesuai jadwal dan tunjukkan kode QR ke petugas.',
        ],
      },
      { t: 'h', text: 'Tips' },
      {
        t: 'list',
        items: [
          'Booking segera setelah akun aktif; slot cepat penuh, terutama musim ramai.',
          'Satu izin berlaku untuk satu sesi. Batas berapa kali boleh mendapat izin dapat berubah; ikuti ketentuan di aplikasi.',
          'Jamaah wanita masuk melalui jalur dan jam khusus wanita yang tertera di izin.',
          'Datang lebih awal dan ikuti arahan petugas; waktu di dalam Raudhah dibatasi.',
          'Travel boleh membantu membuatkan akun, tetapi akun dan izinnya atas nama jamaah masing-masing.',
        ],
      },
      {
        t: 'note',
        text: 'Aturan Nusuk sering diperbarui. Selalu cek ketentuan terbaru di aplikasi sebelum berangkat.',
      },
    ],
    faq: [
      {
        q: 'Apakah bisa masuk Raudhah tanpa Nusuk?',
        a: 'Tidak. Masuk ke area Raudhah memerlukan izin (tasreh) dari aplikasi Nusuk.',
      },
      {
        q: 'Apakah izin Raudhah bisa diurus travel?',
        a: 'Sejak 2026, izin diurus melalui akun Nusuk atas nama masing-masing jamaah. Travel boleh membantu membuatkan akun, tetapi tidak lagi mendaftarkan secara kolektif.',
      },
      {
        q: 'Bagaimana jadwal Raudhah untuk wanita?',
        a: 'Pilih kategori wanita di aplikasi; jam dan jalur masuk wanita berbeda dari pria dan tertera di izin.',
      },
    ],
    related: [
      { to: '/ziyarah/raudhah', label: 'Sejarah & keutamaan Raudhah' },
      { to: '/ziyarah', label: 'Tempat ziarah di Madinah' },
      { to: '/live/madinah', label: 'Live Masjid Nabawi' },
    ],
  },

  // ───────────────────────── Doa masuk Masjidil Haram ─────────────────────────
  {
    slug: 'doa-masuk-masjidil-haram',
    title: 'Doa Masuk Masjidil Haram & Melihat Ka’bah Sesuai Sunnah: Arab, Latin, Artinya',
    h1: 'Doa Masuk Masjidil Haram dan Saat Melihat Ka’bah',
    description:
      'Doa masuk Masjidil Haram sesuai sunnah lengkap Arab, latin, dan artinya, serta penjelasan tentang doa saat pertama melihat Ka’bah.',
    updated: UPDATED,
    intro:
      'Doa masuk Masjidil Haram sama dengan doa masuk masjid lainnya. Dahulukan kaki kanan, lalu bacalah doa berikut.',
    blocks: [
      {
        t: 'doa',
        title: 'Basmalah dan shalawat',
        arabic: 'بِسْمِ اللَّهِ، وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ',
        latin: 'Bismillāh, was-salāmu ‘alā rasūlillāh',
        arti: 'Dengan nama Allah, semoga keselamatan tercurah kepada Rasulullah.',
        ref: 'HR. Ibnu Majah no. 771 (shahih)',
      },
      {
        t: 'doa',
        title: 'Memohon dibukakan pintu rahmat',
        arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
        latin: 'Allāhummaftaḥ lī abwāba raḥmatik',
        arti: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
        ref: 'HR. Muslim no. 713',
      },
      {
        t: 'doa',
        title: 'Berlindung dari setan',
        arabic: 'أَعُوذُ بِاللَّهِ الْعَظِيمِ، وَبِوَجْهِهِ الْكَرِيمِ، وَسُلْطَانِهِ الْقَدِيمِ، مِنَ الشَّيْطَانِ الرَّجِيمِ',
        latin: 'A‘ūdzu billāhil-‘aẓīm, wa biwajhihil-karīm, wa sulṭānihil-qadīm, minasy-syaiṭānir-rajīm',
        arti: 'Aku berlindung kepada Allah Yang Mahaagung, dengan wajah-Nya yang mulia dan kekuasaan-Nya yang abadi, dari setan yang terkutuk.',
        ref: 'HR. Abu Dawud no. 466 (shahih)',
      },
      {
        t: 'doa',
        title: 'Saat keluar masjid',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
        latin: 'Allāhumma innī as’aluka min faḍlik',
        arti: 'Ya Allah, aku memohon karunia-Mu. (Keluar dengan kaki kiri.)',
        ref: 'HR. Muslim no. 713',
      },
      { t: 'h', text: 'Doa saat pertama melihat Ka’bah' },
      {
        t: 'p',
        text: 'Doa “Allahumma zid hadzal baita tasyrifan…” yang populer di buku saku diriwayatkan dengan sanad yang lemah, sehingga tidak ada doa khusus yang shahih saat melihat Ka’bah. Silakan berdoa dengan doa apa saja yang baik sesuai hajat Anda.',
      },
    ],
    faq: [
      {
        q: 'Apakah doa masuk Masjidil Haram berbeda dengan masjid lain?',
        a: 'Tidak ada doa khusus yang shahih untuk Masjidil Haram; yang dibaca adalah doa masuk masjid yang umum.',
      },
      {
        q: 'Apakah ada doa khusus melihat Ka’bah?',
        a: 'Riwayat doa melihat Ka’bah yang populer sanadnya lemah. Berdoalah dengan doa yang baik sesuai keinginan Anda.',
      },
    ],
    related: [
      { to: '/doa/harian', label: 'Doa harian lengkap' },
      { to: '/peta', label: 'Peta pintu Masjidil Haram' },
      { to: '/live/makkah', label: 'Live Makkah hari ini' },
    ],
  },

  // ───────────────────────── Perlengkapan ─────────────────────────
  {
    slug: 'perlengkapan-umroh',
    title: 'Perlengkapan Umroh 12 Hari untuk Pria & Wanita: Checklist Lengkap',
    h1: 'Checklist Perlengkapan Umroh 12 Hari untuk Pria dan Wanita',
    description:
      'Daftar perlengkapan umroh 12 hari untuk laki-laki dan perempuan: dokumen, pakaian ihram, kesehatan, ibadah, elektronik, dan keuangan.',
    updated: UPDATED,
    intro:
      'Bawalah secukupnya: perjalanan umroh banyak berjalan kaki dan bagasi terbatas. Daftar ini disusun untuk perjalanan sekitar 9 sampai 12 hari.',
    blocks: [
      { t: 'h', text: 'Dokumen (di tas kecil yang selalu dibawa)' },
      {
        t: 'list',
        items: [
          'Paspor (masa berlaku minimal 6 bulan) dan fotokopinya.',
          'Visa umroh (cetak dan simpan di HP).',
          'Tiket pesawat dan itinerary dari travel.',
          'Kartu identitas jamaah dari travel.',
          'Sertifikat vaksin bila diminta.',
          'Nomor darurat: muthawwif, ketua rombongan, KJRI Jeddah, keluarga.',
        ],
      },
      { t: 'h', text: 'Pakaian pria' },
      {
        t: 'list',
        items: [
          '2 set kain ihram dan sabuk ihram.',
          'Sandal yang tidak menutup mata kaki untuk saat ihram.',
          'Baju harian 3 sampai 5 stel dan pakaian dalam.',
        ],
      },
      { t: 'h', text: 'Pakaian wanita' },
      {
        t: 'list',
        items: [
          'Gamis atau pakaian yang menutup aurat, kaos kaki, dan mukena ringan.',
          'Baju harian 3 sampai 5 stel dan pakaian dalam.',
        ],
      },
      { t: 'h', text: 'Untuk semua' },
      {
        t: 'list',
        items: [
          'Jaket tipis (AC masjid dan pesawat dingin).',
          'Sandal atau sepatu yang nyaman untuk berjalan jauh, dan kantong sandal.',
          'Obat pribadi dan resep dokter, vitamin, obat flu dan maag, plester lecet.',
          'Masker, hand sanitizer, tisu basah.',
          'Sabun, sampo, dan pelembap tanpa pewangi untuk saat ihram.',
          'Gunting kecil atau alat cukur untuk tahallul (di bagasi).',
          'Botol minum kecil untuk air zamzam.',
          'HP, charger, powerbank (di kabin, sesuai aturan maskapai), dan colokan tipe G (3 kaki).',
          'Paket roaming yang sudah aktif sebelum berangkat.',
          'Uang riyal secukupnya dan kartu debit atau kredit.',
          'Tas selempang kecil untuk ke masjid.',
        ],
      },
      {
        t: 'note',
        text: 'Aturan vaksin, bagasi, dan powerbank bisa berubah; cek ulang ke travel dan maskapai sebelum berangkat.',
      },
    ],
    faq: [
      {
        q: 'Berapa baju yang dibawa untuk umroh 12 hari?',
        a: 'Cukup 3 sampai 5 stel baju harian; hotel biasanya menyediakan layanan laundry.',
      },
      {
        q: 'Apakah pria perlu membawa 2 kain ihram?',
        a: 'Disarankan 2 set, agar ada cadangan bila kotor atau basah.',
      },
    ],
    related: [
      { to: '/store', label: 'Haramain Store' },
      { to: '/panduan/paket-roaming-umroh', label: 'Paket roaming umroh' },
      { to: '/cuaca', label: 'Cuaca Makkah & Madinah' },
    ],
  },

  // ───────────────────────── Doa titipan ─────────────────────────
  {
    slug: 'doa-umroh-untuk-orang-tua-dan-keluarga',
    title: 'Doa Umroh untuk Orang Tua, Keluarga & Titipan Doa: Arab, Latin, Artinya',
    h1: 'Doa untuk Orang Tua dan Keluarga Saat Umroh',
    description:
      'Doa untuk orang tua dan keluarga yang bisa dibaca di Tanah Suci, doa melepas jamaah umroh, dan keutamaan umroh mabrur, berdasarkan Al-Qur’an dan hadits shahih.',
    updated: UPDATED,
    intro:
      'Jamaah umroh sering membawa titipan doa dari keluarga dan sahabat. Mendoakan orang lain adalah amalan yang dianjurkan; berikut doa-doa dari Al-Qur’an dan hadits yang bisa dibaca.',
    blocks: [
      {
        t: 'doa',
        title: 'Keutamaan mendoakan saudara',
        arti: 'Doa seorang muslim untuk saudaranya tanpa sepengetahuannya dikabulkan; di sisinya ada malaikat yang berkata, “Aamiin, dan bagimu yang semisal.”',
        ref: 'HR. Muslim no. 2733',
      },
      {
        t: 'doa',
        title: 'Doa untuk diri sendiri dan orang tua',
        arabic: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ',
        latin: 'Rabbighfir lī wa liwālidayya',
        arti: 'Wahai Rabbku, ampunilah aku dan kedua orang tuaku.',
        ref: 'QS. Nuh: 28',
      },
      {
        t: 'doa',
        title: 'Memohon rahmat untuk orang tua',
        arabic: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
        latin: 'Rabbirḥamhumā kamā rabbayānī ṣaghīrā',
        arti: 'Wahai Rabbku, sayangilah keduanya sebagaimana mereka mendidikku waktu kecil.',
        ref: 'QS. Al-Isra’: 24',
      },
      {
        t: 'doa',
        title: 'Doa kebaikan dunia dan akhirat',
        arabic: RABBANA_AR,
        latin: RABBANA_LATIN,
        arti: RABBANA_ARTI,
        ref: 'QS. Al-Baqarah: 201',
      },
      { t: 'h', text: 'Doa melepas keluarga yang berangkat umroh' },
      {
        t: 'doa',
        title: 'Dibaca oleh yang ditinggal',
        arabic: 'أَسْتَوْدِعُ اللَّهَ دِينَكَ وَأَمَانَتَكَ وَخَوَاتِيمَ عَمَلِكَ',
        latin: 'Astaudi‘ullāha dīnaka wa amānataka wa khawātīma ‘amalik',
        arti: 'Aku titipkan kepada Allah agamamu, amanahmu, dan penutup amalmu.',
        ref: 'HR. Tirmidzi no. 3443 (hasan shahih)',
      },
      { t: 'h', text: 'Keutamaan umroh' },
      {
        t: 'doa',
        title: 'Umroh menghapus dosa',
        arti: 'Antara umroh yang satu dengan umroh berikutnya adalah penghapus dosa di antara keduanya, dan haji yang mabrur tidak ada balasan baginya selain surga.',
        ref: 'HR. Bukhari no. 1773, Muslim no. 1349',
      },
      {
        t: 'p',
        text: 'Tidak ada lafaz doa khusus “umroh mabrur” dari Nabi ﷺ. Mohonlah dengan bahasa sendiri agar ibadah diterima, misalnya memohon agar umroh menjadi penghapus dosa dan diberi kesempatan kembali.',
      },
    ],
    faq: [
      {
        q: 'Bolehkah menitip doa kepada jamaah umroh?',
        a: 'Boleh. Mendoakan orang lain dianjurkan, dan doa untuk saudara tanpa sepengetahuannya dikabulkan (HR. Muslim no. 2733).',
      },
      {
        q: 'Apa doa untuk orang tua yang sudah meninggal?',
        a: 'Di antaranya “Rabbighfir li wa liwalidayya” (QS. Nuh: 28) dan “Rabbirhamhuma kama rabbayani shaghira” (QS. Al-Isra’: 24).',
      },
    ],
    related: [
      { to: '/doa', label: 'Kumpulan doa & dzikir' },
      { to: '/panduan/niat-umroh', label: 'Niat umroh & badal umroh' },
      { to: '/belajar/umrah', label: 'Tata cara umroh' },
    ],
  },
];

export const findPanduan = (slug: string | undefined) => PANDUAN_LIST.find((p) => p.slug === slug);
