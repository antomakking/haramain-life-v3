/** Materi "Belajar Haji" dan "Belajar Umrah". */
type Bi = { id: string; en: string };

export type Ibadah = 'haji' | 'umrah';

export interface Bacaan {
  arabic: string;
  latin: string;
  meaning: Bi;
}

export interface Langkah {
  id: string;
  /** Penanda waktu, mis. 8 Dzulhijjah. */
  when?: Bi;
  title: Bi;
  summary: Bi;
  points: Bi[];
  bacaan?: Bacaan[];
  /** Status hukum langkah. */
  hukum?: 'rukun' | 'wajib' | 'sunnah';
}

export interface Panduan {
  title: Bi;
  intro: Bi;
  steps: Langkah[];
  rukun: Bi[];
  wajib: Bi[];
  note: Bi;
}

// ───────────── Bacaan ─────────────
export const TALBIYAH: Bacaan = {
  arabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  latin: "Labbaikallāhumma labbaik, labbaika lā syarīka laka labbaik, innal-ḥamda wan-ni'mata laka wal-mulk, lā syarīka lak",
  meaning: {
    id: 'Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Aku penuhi panggilan-Mu, tiada sekutu bagi-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan adalah milik-Mu, tiada sekutu bagi-Mu.',
    en: 'Here I am, O Allah, here I am. Here I am, You have no partner, here I am. All praise, blessings and dominion are Yours; You have no partner.',
  },
};
export const NIAT_UMRAH: Bacaan = {
  arabic: 'لَبَّيْكَ عُمْرَةً',
  latin: "Labbaika 'umratan",
  meaning: { id: 'Aku penuhi panggilan-Mu untuk berumrah.', en: 'Here I am for Umrah.' },
};
export const NIAT_HAJI: Bacaan = {
  arabic: 'لَبَّيْكَ حَجًّا',
  latin: 'Labbaika ḥajjan',
  meaning: { id: 'Aku penuhi panggilan-Mu untuk berhaji.', en: 'Here I am for Hajj.' },
};
export const RABBANA: Bacaan = {
  arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  latin: "Rabbanā ātinā fid-dunyā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā 'ażāban-nār",
  meaning: {
    id: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka. (QS. Al-Baqarah: 201)',
    en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire. (Al-Baqarah 2:201)',
  },
};
export const ISTILAM: Bacaan = {
  arabic: 'بِسْمِ اللَّهِ، اللَّهُ أَكْبَرُ',
  latin: 'Bismillāh, Allāhu akbar',
  meaning: { id: 'Dengan nama Allah, Allah Maha Besar.', en: 'In the name of Allah, Allah is the Greatest.' },
};
export const SHAFA: Bacaan = {
  arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ',
  latin: "Innaṣ-ṣafā wal-marwata min sya'ā'irillāh",
  meaning: {
    id: 'Sesungguhnya Shafa dan Marwah termasuk syiar-syiar Allah. (QS. Al-Baqarah: 158) — dibaca saat pertama kali naik ke Shafa.',
    en: 'Indeed, Safa and Marwah are among the symbols of Allah. (Al-Baqarah 2:158) — recited when first ascending Safa.',
  },
};
export const DZIKIR_ARAFAH: Bacaan = {
  arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
  latin: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu, wa huwa 'alā kulli syai'in qadīr",
  meaning: {
    id: 'Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu. (Doa terbaik di hari Arafah — HR. Tirmidzi)',
    en: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and the praise, and He is over all things capable. (Best supplication on the day of Arafah — Tirmidhi)',
  },
};

// ───────────── Langkah bersama ─────────────
const PERSIAPAN_IHRAM: Langkah = {
  id: 'persiapan',
  title: { id: 'Persiapan sebelum ihram', en: 'Preparing for ihram' },
  summary: { id: 'Bersuci dan mengenakan pakaian ihram sebelum sampai miqat.', en: 'Purify yourself and put on ihram garments before the miqat.' },
  points: [
    { id: 'Potong kuku, rapikan rambut, lalu mandi sunnah ihram (berlaku juga bagi wanita haid/nifas).', en: 'Trim nails and hair, then take the sunnah ihram bath (also for women in menses/postnatal bleeding).' },
    { id: 'Pria memakai wewangian di badan (bukan di kain ihram), lalu dua lembar kain ihram tanpa jahitan dan sandal yang tidak menutup mata kaki.', en: 'Men apply perfume to the body (not the ihram cloth), then wear two unstitched sheets and sandals that leave the ankles uncovered.' },
    { id: 'Wanita memakai pakaian biasa yang menutup aurat; tidak memakai cadar dan sarung tangan.', en: 'Women wear ordinary clothing covering the awrah, without face veil (niqab) or gloves.' },
    { id: 'Bila memungkinkan, shalat sunnah atau berihram setelah shalat fardhu.', en: 'If possible, enter ihram after a prayer.' },
  ],
  hukum: 'sunnah',
};

const THAWAF = (kind: Ibadah): Langkah => ({
  id: 'thawaf',
  title: kind === 'umrah' ? { id: 'Thawaf umrah', en: 'Umrah tawaf' } : { id: 'Thawaf ifadhah', en: 'Tawaf al-Ifadah' },
  summary: {
    id: 'Mengelilingi Ka’bah 7 putaran, mulai dan berakhir di garis Hajar Aswad, Ka’bah di sebelah kiri.',
    en: 'Circle the Ka’bah 7 times, starting and ending at the Black Stone line, with the Ka’bah on your left.',
  },
  points: [
    { id: 'Dalam keadaan suci dari hadats dan najis, serta menutup aurat.', en: 'Be in a state of purity and covering the awrah.' },
    { id: 'Mulai sejajar Hajar Aswad (penanda lampu hijau): menghadap, angkat tangan kanan sambil membaca "Bismillāh, Allāhu akbar" (istilam) setiap melewatinya.', en: 'Start in line with the Black Stone (green light marker): face it, raise the right hand and say "Bismillah, Allahu akbar" each time you pass it.' },
    ...(kind === 'umrah'
      ? [
          { id: 'Pria disunnahkan idhthiba’ (bahu kanan terbuka) selama thawaf, dan raml (jalan cepat langkah pendek) pada 3 putaran pertama bila memungkinkan.', en: 'Men should do idtiba’ (right shoulder bare) during tawaf, and raml (brisk short steps) in the first 3 rounds if possible.' },
        ]
      : [
          { id: 'Dilakukan setelah wukuf (umumnya 10 Dzulhijjah atau hari-hari sesudahnya) dengan pakaian biasa bila sudah tahallul awal.', en: 'Done after Arafah (usually 10 Dhul-Hijjah or later), in normal clothes if the first release has been made.' },
        ]),
    { id: 'Tidak ada doa khusus tiap putaran: perbanyak dzikir dan doa apa saja. Di antara Rukun Yamani dan Hajar Aswad dianjurkan membaca "Rabbanā ātinā…".', en: 'There is no fixed prayer per round: make any dhikr and dua. Between the Yemeni Corner and the Black Stone, recite "Rabbana atina…".' },
    { id: 'Bila padat, thawaf boleh di lantai atas; jangan memaksakan diri mencium Hajar Aswad.', en: 'If crowded, use the upper floors; do not push to kiss the Black Stone.' },
  ],
  bacaan: [ISTILAM, RABBANA],
  hukum: 'rukun',
});

const SHALAT_ZAMZAM: Langkah = {
  id: 'shalat-thawaf',
  title: { id: 'Shalat 2 rakaat & minum zamzam', en: 'Two rak’ahs & Zamzam' },
  summary: { id: 'Shalat sunnah thawaf di belakang Maqam Ibrahim atau di mana saja di masjid.', en: 'Pray two rak’ahs behind Maqam Ibrahim or anywhere in the mosque.' },
  points: [
    { id: 'Pria menutup kembali bahu kanan sebelum shalat.', en: 'Men cover the right shoulder again before praying.' },
    { id: 'Dianjurkan membaca Al-Kafirun di rakaat pertama dan Al-Ikhlas di rakaat kedua.', en: 'Recite Al-Kafirun in the first rak’ah and Al-Ikhlas in the second.' },
    { id: 'Minum air zamzam dan berdoa sesuai hajat.', en: 'Drink Zamzam water and make dua for your needs.' },
  ],
  hukum: 'sunnah',
};

const SAI = (kind: Ibadah): Langkah => ({
  id: 'sai',
  title: kind === 'umrah' ? { id: "Sa'i", en: "Sa'i" } : { id: "Sa'i haji", en: "Hajj sa'i" },
  summary: { id: 'Berjalan 7 kali antara bukit Shafa dan Marwah, dimulai dari Shafa dan berakhir di Marwah.', en: 'Walk 7 times between Safa and Marwah, starting at Safa and ending at Marwah.' },
  points: [
    { id: 'Shafa → Marwah dihitung 1 kali, Marwah → Shafa dihitung 1 kali lagi.', en: 'Safa → Marwah counts as one, Marwah → Safa counts as another.' },
    { id: 'Di Shafa dan Marwah menghadap Ka’bah, bertakbir, bertahlil, dan berdoa.', en: 'At Safa and Marwah, face the Ka’bah, say takbir and tahlil, and make dua.' },
    { id: 'Pria berlari kecil di antara dua lampu hijau; wanita berjalan biasa.', en: 'Men jog between the two green lights; women walk normally.' },
    { id: "Tidak disyaratkan suci dari hadats, tetapi dianjurkan. Kursi roda/skuter tersedia di lantai atas.", en: 'Purity is recommended but not required. Wheelchairs/scooters are available upstairs.' },
    ...(kind === 'haji'
      ? [{ id: "Bagi haji tamattu', sa'i haji tetap dilakukan setelah thawaf ifadhah.", en: "For tamattu' pilgrims, the hajj sa'i is performed after tawaf al-ifadah." }]
      : []),
  ],
  bacaan: [SHAFA],
  hukum: 'rukun',
});

const LARANGAN: Bi[] = [
  { id: 'Pria: memakai pakaian berjahit/yang membentuk tubuh (baju, celana, kaus kaki) dan menutup kepala.', en: 'Men: wearing stitched/fitted clothes (shirts, trousers, socks) and covering the head.' },
  { id: 'Wanita: menutup wajah (cadar/niqab) dan memakai sarung tangan.', en: 'Women: covering the face (niqab) and wearing gloves.' },
  { id: 'Memakai wewangian setelah berihram, pada badan maupun pakaian.', en: 'Using perfume after entering ihram, on body or clothes.' },
  { id: 'Memotong atau mencabut rambut dan bulu, serta memotong kuku.', en: 'Cutting or plucking hair, and clipping nails.' },
  { id: 'Berburu atau membunuh binatang buruan darat, serta merusak tanaman Tanah Haram.', en: 'Hunting land game, and damaging plants of the Haram.' },
  { id: 'Akad nikah, menikahkan, atau melamar.', en: 'Marrying, conducting a marriage, or proposing.' },
  { id: 'Hubungan suami-istri dan segala pendahuluannya.', en: 'Marital relations and anything leading to them.' },
  { id: 'Berkata kotor, berbuat maksiat, dan bertengkar (rafats, fusuq, jidal).', en: 'Obscene talk, sin and quarrelling (rafath, fusuq, jidal).' },
];
export const LARANGAN_IHRAM = LARANGAN;

export const LARANGAN_NOTE: Bi = {
  id: 'Melanggar larangan karena lupa atau tidak tahu umumnya tidak berdosa, tetapi sebagian pelanggaran tetap mewajibkan fidyah/dam. Tanyakan pembimbing ibadah Anda.',
  en: 'Violations from forgetfulness or ignorance are generally not sinful, but some still require fidyah/dam. Ask your guide.',
};

// ───────────── Umrah ─────────────
export const UMRAH: Panduan = {
  title: { id: 'Belajar Umrah', en: 'Learn Umrah' },
  intro: {
    id: 'Umrah terdiri dari ihram, thawaf, sa’i, dan tahallul. Seluruhnya dapat selesai dalam 3–5 jam, tergantung kepadatan.',
    en: 'Umrah consists of ihram, tawaf, sa’i and tahallul. It can be completed in 3–5 hours depending on crowds.',
  },
  steps: [
    PERSIAPAN_IHRAM,
    {
      id: 'ihram',
      title: { id: 'Niat ihram di miqat', en: 'Ihram at the miqat' },
      summary: { id: 'Berniat umrah di miqat, lalu mulai menjaga larangan ihram.', en: 'Intend Umrah at the miqat; ihram restrictions now apply.' },
      points: [
        { id: 'Dari Madinah: miqat Dzulhulaifah (Bir Ali).', en: 'From Madinah: miqat Dhul-Hulayfah (Bir Ali).' },
        { id: 'Dari Indonesia langsung ke Makkah: berihram di pesawat saat sejajar Yalamlam/Qarnul Manazil (awak kabin biasanya mengumumkan).', en: 'Flying directly to Makkah: enter ihram on the plane when parallel to Yalamlam/Qarn al-Manazil (usually announced by the crew).' },
        { id: 'Boleh menambahkan syarat bila khawatir terhalang: "Fa in ḥabasanī ḥābisun fa maḥillī ḥaitsu ḥabastanī".', en: 'You may add a condition if you fear being prevented: "Fa in habasani habisun fa mahilli haythu habastani".' },
      ],
      bacaan: [NIAT_UMRAH],
      hukum: 'rukun',
    },
    {
      id: 'talbiyah',
      title: { id: 'Talbiyah', en: 'Talbiyah' },
      summary: { id: 'Perbanyak talbiyah sejak berihram hingga akan memulai thawaf.', en: 'Recite the talbiyah often from ihram until starting tawaf.' },
      points: [
        { id: 'Pria mengeraskan suara, wanita cukup terdengar sendiri.', en: 'Men raise their voices; women recite quietly.' },
        { id: 'Saat masuk Masjidil Haram, dahulukan kaki kanan dan baca doa masuk masjid.', en: 'Enter Masjid al-Haram with the right foot and say the dua for entering the mosque.' },
      ],
      bacaan: [TALBIYAH],
      hukum: 'sunnah',
    },
    THAWAF('umrah'),
    SHALAT_ZAMZAM,
    SAI('umrah'),
    {
      id: 'tahallul',
      title: { id: 'Tahallul (cukur)', en: 'Tahallul (shaving/trimming)' },
      summary: { id: 'Mencukur atau memendekkan rambut. Dengan ini umrah selesai dan larangan ihram berakhir.', en: 'Shave or shorten the hair. Umrah is complete and ihram restrictions end.' },
      points: [
        { id: 'Pria: gundul lebih utama, atau memendekkan rambut secara merata.', en: 'Men: shaving the head is better, or shorten the hair evenly.' },
        { id: 'Wanita: memotong ujung rambut kira-kira seruas jari.', en: 'Women: cut about a fingertip’s length from the ends.' },
      ],
      hukum: 'rukun',
    },
  ],
  rukun: [
    { id: 'Ihram (niat)', en: 'Ihram (intention)' },
    { id: 'Thawaf', en: 'Tawaf' },
    { id: "Sa'i", en: "Sa'i" },
    { id: 'Tahallul (mencukur/memotong rambut)', en: 'Tahallul (shaving/trimming)' },
    { id: 'Tertib (berurutan)', en: 'Proper order' },
  ],
  wajib: [
    { id: 'Berihram dari miqat', en: 'Entering ihram at the miqat' },
    { id: 'Menjauhi larangan ihram', en: 'Avoiding ihram prohibitions' },
  ],
  note: {
    id: 'Pembagian rukun dan wajib di atas mengikuti pendapat yang umum diajarkan di Indonesia (mazhab Syafi’i). Meninggalkan rukun membuat umrah tidak sah; meninggalkan wajib diganti dengan dam.',
    en: 'This split of pillars and obligations follows the view commonly taught in Indonesia (Shafi’i school). Missing a pillar invalidates Umrah; missing an obligation requires a dam.',
  },
};

// ───────────── Haji (tamattu') ─────────────
export const HAJI: Panduan = {
  title: { id: 'Belajar Haji', en: 'Learn Hajj' },
  intro: {
    id: "Panduan ini mengikuti haji tamattu' — umrah dulu, lalu haji — yang dipakai sebagian besar jamaah Indonesia. Puncaknya 8–13 Dzulhijjah.",
    en: "This guide follows hajj tamattu' — Umrah first, then Hajj — used by most Indonesian pilgrims. The core days are 8–13 Dhul-Hijjah.",
  },
  steps: [
    {
      id: 'umrah-tamattu',
      when: { id: 'Sebelum 8 Dzulhijjah', en: 'Before 8 Dhul-Hijjah' },
      title: { id: "Umrah tamattu'", en: "Tamattu' Umrah" },
      summary: { id: 'Berihram umrah dari miqat di bulan haji, selesaikan umrah, lalu bebas dari ihram sambil menunggu hari haji.', en: 'Enter ihram for Umrah in the Hajj months, complete it, then leave ihram until the Hajj days.' },
      points: [
        { id: 'Tata caranya sama dengan menu Belajar Umrah.', en: 'Same steps as in Learn Umrah.' },
        { id: "Jamaah tamattu' wajib membayar dam (hadyu) berupa seekor kambing.", en: "Tamattu' pilgrims must offer a hady (one sheep)." },
      ],
      bacaan: [NIAT_UMRAH],
    },
    {
      id: 'tarwiyah',
      when: { id: '8 Dzulhijjah · Tarwiyah', en: '8 Dhul-Hijjah · Tarwiyah' },
      title: { id: 'Ihram haji & ke Mina', en: 'Hajj ihram & to Mina' },
      summary: { id: 'Berihram haji dari pemondokan di Makkah, lalu menuju Mina.', en: 'Enter hajj ihram from your lodging in Makkah, then go to Mina.' },
      points: [
        { id: 'Mandi, memakai pakaian ihram, lalu berniat haji.', en: 'Bathe, wear ihram, then make the hajj intention.' },
        { id: 'Sunnah bermalam di Mina dan shalat Zhuhur–Subuh di sana (diqashar tanpa jamak). Sebagian jamaah Indonesia langsung diberangkatkan ke Arafah.', en: 'It is sunnah to stay in Mina and pray Dhuhr to Fajr there (shortened, not combined). Many Indonesian pilgrims go straight to Arafah.' },
        { id: 'Perbanyak talbiyah.', en: 'Recite the talbiyah often.' },
      ],
      bacaan: [NIAT_HAJI, TALBIYAH],
      hukum: 'rukun',
    },
    {
      id: 'arafah',
      when: { id: '9 Dzulhijjah · Hari Arafah', en: '9 Dhul-Hijjah · Day of Arafah' },
      title: { id: 'Wukuf di Arafah', en: 'Standing at Arafah' },
      summary: { id: 'Inti ibadah haji: berada di Arafah sejak tergelincir matahari hingga terbenam. "Haji adalah Arafah."', en: 'The heart of Hajj: be at Arafah from midday until sunset. "Hajj is Arafah."' },
      points: [
        { id: 'Dengar khutbah Arafah, shalat Zhuhur dan Ashar dijamak taqdim dan diqashar.', en: 'Listen to the Arafah sermon; pray Dhuhr and Asr combined and shortened.' },
        { id: 'Perbanyak doa, dzikir, istighfar, dan membaca Al-Qur’an sambil menghadap kiblat.', en: 'Make abundant dua, dhikr, istighfar and Quran recitation facing the qiblah.' },
        { id: 'Pastikan berada di dalam batas Arafah (ada papan penanda). Jamaah sakit diwukufkan dengan bantuan petugas (safari wukuf).', en: 'Make sure you are within Arafah’s boundaries (signposted). Sick pilgrims are assisted by officials (safari wukuf).' },
        { id: 'Jangan meninggalkan Arafah sebelum matahari terbenam.', en: 'Do not leave Arafah before sunset.' },
      ],
      bacaan: [DZIKIR_ARAFAH],
      hukum: 'rukun',
    },
    {
      id: 'muzdalifah',
      when: { id: 'Malam 10 Dzulhijjah', en: 'Night of 10 Dhul-Hijjah' },
      title: { id: 'Mabit di Muzdalifah', en: 'Overnight at Muzdalifah' },
      summary: { id: 'Setelah maghrib bergerak ke Muzdalifah, bermalam hingga lewat tengah malam.', en: 'After sunset move to Muzdalifah and stay past midnight.' },
      points: [
        { id: 'Shalat Maghrib dan Isya dijamak ta’khir (Isya diqashar).', en: 'Pray Maghrib and Isha combined (Isha shortened).' },
        { id: 'Kumpulkan kerikil sebesar biji kacang untuk melontar jumrah (7 untuk 10 Dzulhijjah; total 49 atau 70).', en: 'Collect pebbles the size of chickpeas for stoning (7 for the 10th; 49 or 70 in total).' },
        { id: 'Lansia, wanita, dan jamaah lemah boleh berangkat ke Mina setelah tengah malam.', en: 'The elderly, women and the weak may leave for Mina after midnight.' },
      ],
      hukum: 'wajib',
    },
    {
      id: 'nahr',
      when: { id: '10 Dzulhijjah · Idul Adha', en: '10 Dhul-Hijjah · Eid al-Adha' },
      title: { id: 'Jumrah Aqabah, dam, dan cukur', en: 'Jamrat al-Aqabah, sacrifice & shaving' },
      summary: { id: 'Melontar Jumrah Aqabah, menyembelih dam, lalu mencukur rambut: tahallul awal.', en: 'Stone Jamrat al-Aqabah, offer the sacrifice, then shave: first release.' },
      points: [
        { id: 'Lontar 7 kerikil satu per satu ke Jumrah Aqabah sambil bertakbir. Talbiyah berhenti saat mulai melontar.', en: 'Throw 7 pebbles one by one at Jamrat al-Aqabah saying takbir. Stop the talbiyah once stoning begins.' },
        { id: "Menyembelih dam tamattu' (biasanya dikoordinasi lewat bank/penyelenggara).", en: "Offer the tamattu' sacrifice (usually arranged via a bank/organiser)." },
        { id: 'Cukur atau potong rambut. Setelah 2 dari 3 amalan (lontar, cukur, thawaf ifadhah), jamaah tahallul awal: semua larangan ihram gugur kecuali hubungan suami-istri.', en: 'Shave or trim. After 2 of 3 acts (stoning, shaving, tawaf al-ifadah), the first release applies: all ihram restrictions lift except marital relations.' },
      ],
      bacaan: [{ arabic: 'اللَّهُ أَكْبَرُ', latin: 'Allāhu akbar', meaning: { id: 'Allah Maha Besar — diucapkan setiap melontar satu kerikil.', en: 'Allah is the Greatest — said with each pebble.' } }],
      hukum: 'wajib',
    },
    THAWAF('haji'),
    SAI('haji'),
    {
      id: 'tasyriq',
      when: { id: '11–13 Dzulhijjah · Hari Tasyriq', en: '11–13 Dhul-Hijjah · Days of Tashriq' },
      title: { id: 'Mabit di Mina & melontar 3 jumrah', en: 'Nights in Mina & stoning the 3 jamarat' },
      summary: { id: 'Bermalam di Mina dan setiap hari melontar Jumrah Ula, Wustha, lalu Aqabah, masing-masing 7 kerikil.', en: 'Stay nights in Mina and each day stone the Small, Middle and Aqabah jamarat, 7 pebbles each.' },
      points: [
        { id: 'Waktu melontar dimulai setelah tergelincir matahari (ikuti jadwal lontar dari petugas).', en: 'Stoning starts after midday (follow the official stoning schedule).' },
        { id: 'Setelah Jumrah Ula dan Wustha, dianjurkan berhenti menghadap kiblat dan berdoa.', en: 'After the Small and Middle jamarat, stop, face the qiblah and make dua.' },
        { id: 'Nafar awal: meninggalkan Mina pada 12 Dzulhijjah sebelum maghrib. Nafar tsani: tinggal hingga 13 Dzulhijjah.', en: 'Early departure: leave Mina on the 12th before sunset. Late departure: stay until the 13th.' },
        { id: 'Jamaah uzur boleh mewakilkan lontaran kepada orang lain yang juga sedang berhaji.', en: 'Those with valid excuses may delegate stoning to another pilgrim.' },
      ],
      hukum: 'wajib',
    },
    {
      id: 'wada',
      when: { id: 'Sebelum meninggalkan Makkah', en: 'Before leaving Makkah' },
      title: { id: "Thawaf wada'", en: 'Farewell tawaf' },
      summary: { id: "Thawaf perpisahan 7 putaran menjadi amalan terakhir di Makkah.", en: 'A 7-round farewell tawaf as your last act in Makkah.' },
      points: [
        { id: 'Tidak diikuti sa’i dan dilakukan dengan pakaian biasa.', en: 'Not followed by sa’i; done in normal clothes.' },
        { id: 'Wanita haid atau nifas tidak wajib thawaf wada’.', en: 'Women in menses or postnatal bleeding are exempt.' },
      ],
      bacaan: [RABBANA],
      hukum: 'wajib',
    },
  ],
  rukun: [
    { id: 'Ihram (niat)', en: 'Ihram (intention)' },
    { id: 'Wukuf di Arafah', en: 'Standing at Arafah' },
    { id: 'Thawaf ifadhah', en: 'Tawaf al-Ifadah' },
    { id: "Sa'i", en: "Sa'i" },
    { id: 'Mencukur/memotong rambut', en: 'Shaving/trimming' },
    { id: 'Tertib (berurutan)', en: 'Proper order' },
  ],
  wajib: [
    { id: 'Berihram dari miqat', en: 'Entering ihram at the miqat' },
    { id: 'Mabit di Muzdalifah', en: 'Overnight at Muzdalifah' },
    { id: 'Mabit di Mina pada hari tasyriq', en: 'Nights in Mina on the days of tashriq' },
    { id: 'Melontar jumrah', en: 'Stoning the jamarat' },
    { id: "Thawaf wada'", en: 'Farewell tawaf' },
    { id: 'Menjauhi larangan ihram', en: 'Avoiding ihram prohibitions' },
  ],
  note: {
    id: 'Pembagian rukun dan wajib mengikuti pendapat yang umum diajarkan di Indonesia (mazhab Syafi’i). Meninggalkan rukun membuat haji tidak sah; meninggalkan wajib diganti dengan dam. Selalu ikuti arahan pembimbing ibadah dan petugas haji.',
    en: 'This split follows the view commonly taught in Indonesia (Shafi’i school). Missing a pillar invalidates Hajj; missing an obligation requires a dam. Always follow your guide and hajj officials.',
  },
};

export const PANDUAN: Record<Ibadah, Panduan> = { haji: HAJI, umrah: UMRAH };
