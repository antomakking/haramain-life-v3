/** Pendamping Umrah: tuntunan langkah demi langkah saat jamaah sedang melaksanakan umrah. */
import { ISTILAM, NIAT_UMRAH, RABBANA, SHAFA, TALBIYAH, type Bacaan } from './belajar';

import type { Bi, Mulai, PendampingStep } from './pendamping';

export type { PendampingStep };

export const DOA_MASUK_MASJID: Bacaan = {
  arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
  latin: 'Allāhummaftaḥ lī abwāba raḥmatik',
  meaning: {
    id: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu. (HR. Muslim no. 713)',
    en: 'O Allah, open for me the gates of Your mercy. (Muslim 713)',
  },
};

export const DZIKIR_SHAFA: Bacaan = {
  arabic:
    'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
  latin:
    "Allāhu akbar ×3. Lā ilāha illallāhu waḥdahu lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr. Lā ilāha illallāhu waḥdah, anjaza wa'dah, wa naṣara 'abdah, wa hazamal-aḥzāba waḥdah",
  meaning: {
    id: 'Allah Maha Besar (3×). Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya; milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu. Tiada tuhan selain Allah semata; Dia menepati janji-Nya, menolong hamba-Nya, dan mengalahkan pasukan sekutu sendirian. — Dibaca menghadap Ka’bah di atas Shafa dan Marwah, diulang 3 kali diselingi doa. (HR. Muslim no. 1218)',
    en: 'Allah is the Greatest (3×). None has the right to be worshipped but Allah alone, without partner; His is the dominion and the praise, and He is able to do all things. None has the right to be worshipped but Allah alone; He fulfilled His promise, aided His servant and defeated the confederates alone. — Said facing the Ka’bah on Safa and Marwah, three times with dua in between. (Muslim 1218)',
  },
};

export const PENDAMPING_UMRAH: PendampingStep[] = [
  {
    id: 'persiapan',
    hukum: 'persiapan',
    where: { id: 'Di hotel, sebelum berangkat ke miqat', en: 'At the hotel, before leaving for the miqat' },
    title: { id: 'Bersiap untuk ihram', en: 'Get ready for ihram' },
    intro: {
      id: 'Bersihkan diri dan kenakan pakaian ihram sebelum sampai di miqat. Niat belum diucapkan di tahap ini.',
      en: 'Clean yourself and put on ihram clothing before reaching the miqat. The intention is not made yet.',
    },
    checks: [
      { id: 'Memotong kuku dan merapikan rambut/bulu', en: 'Trim nails and tidy hair' },
      { id: 'Mandi sunnah ihram (juga bagi wanita haid/nifas)', en: 'Take the sunnah ihram bath (also for women in menses/postnatal bleeding)' },
      { id: 'Pria: wewangian di badan, lalu dua kain ihram & sandal terbuka mata kaki', en: 'Men: perfume on the body, then two ihram sheets & sandals leaving the ankles bare' },
      { id: 'Wanita: pakaian menutup aurat, tanpa cadar dan sarung tangan', en: 'Women: clothing covering the awrah, without niqab or gloves' },
      { id: 'Bawa botol minum, kantong sandal, dan gunting kecil untuk tahallul', en: 'Bring a water bottle, a shoe bag and small scissors for tahallul' },
    ],
    tips: [
      { id: 'Simpan nomor muthawwif/pembimbing dan tentukan titik kumpul bila terpisah dari rombongan.', en: 'Save your guide’s number and agree on a meeting point in case you get separated.' },
    ],
  },
  {
    id: 'niat',
    hukum: 'rukun',
    where: { id: 'Di miqat (Bir Ali) atau di pesawat saat sejajar miqat', en: 'At the miqat (Bir Ali) or on the plane when parallel to it' },
    title: { id: 'Niat ihram umrah', en: 'Intention of ihram for Umrah' },
    intro: {
      id: 'Ucapkan niat umrah di miqat. Sejak saat ini Anda dalam keadaan ihram dan larangan ihram mulai berlaku.',
      en: 'Declare the Umrah intention at the miqat. From now on you are in ihram and its restrictions apply.',
    },
    checks: [
      { id: 'Sudah berada di miqat atau sejajar dengannya', en: 'I am at or parallel to the miqat' },
      { id: 'Mengucapkan "Labbaika ‘umratan"', en: 'Said "Labbaika ‘umratan"' },
      { id: 'Memahami larangan ihram (lihat Belajar Umrah)', en: 'I understand the ihram restrictions (see Learn Umrah)' },
    ],
    bacaan: [NIAT_UMRAH],
    tips: [
      {
        id: 'Bila khawatir terhalang (sakit, dll.), boleh menambahkan syarat: "Fa in ḥabasanī ḥābisun fa maḥillī ḥaitsu ḥabastanī".',
        en: 'If you fear being prevented (illness, etc.), you may add: "Fa in habasani habisun fa mahilli haythu habastani".',
      },
    ],
  },
  {
    id: 'talbiyah',
    hukum: 'sunnah',
    where: { id: 'Sepanjang perjalanan ke Makkah', en: 'On the way to Makkah' },
    title: { id: 'Perbanyak talbiyah', en: 'Recite the talbiyah often' },
    intro: {
      id: 'Kumandangkan talbiyah sepanjang perjalanan hingga akan memulai tawaf. Setibanya di Makkah, simpan barang dan berwudu.',
      en: 'Keep reciting the talbiyah on the way until you are about to start tawaf. On arrival in Makkah, drop your bags and make wudu.',
    },
    checks: [
      { id: 'Membaca talbiyah (pria bersuara keras, wanita pelan)', en: 'Recited the talbiyah (men aloud, women quietly)' },
      { id: 'Tiba di Makkah, menyimpan barang di hotel', en: 'Arrived in Makkah and left bags at the hotel' },
      { id: 'Berwudu sebelum ke Masjidil Haram', en: 'Made wudu before going to Masjid al-Haram' },
    ],
    bacaan: [TALBIYAH],
    dalil: {
      id: 'Talbiyah orang yang berumrah berhenti saat memulai tawaf (atsar Ibnu Abbas, HR. Tirmidzi no. 919).',
      en: 'The talbiyah of an Umrah pilgrim stops when tawaf begins (report of Ibn Abbas, Tirmidhi 919).',
    },
  },
  {
    id: 'masuk',
    hukum: 'sunnah',
    where: { id: 'Pintu Masjidil Haram menuju mataf', en: 'Masjid al-Haram gate to the mataf' },
    title: { id: 'Masuk Masjidil Haram', en: 'Enter Masjid al-Haram' },
    intro: {
      id: 'Masuk dengan kaki kanan dan berdoa, lalu menuju area tawaf (mataf) dan sejajarkan diri dengan Hajar Aswad.',
      en: 'Enter with the right foot and say the dua, then go to the tawaf area (mataf) and line up with the Black Stone.',
    },
    checks: [
      { id: 'Masuk dengan kaki kanan dan membaca doa masuk masjid', en: 'Entered with the right foot and said the dua' },
      { id: 'Pria: idhthiba’ (bahu kanan terbuka)', en: 'Men: idtiba’ (right shoulder bare)' },
      { id: 'Berdiri sejajar Hajar Aswad (penanda lampu hijau)', en: 'Standing in line with the Black Stone (green light marker)' },
      { id: 'Berhenti bertalbiyah', en: 'Stopped the talbiyah' },
    ],
    bacaan: [DOA_MASUK_MASJID],
    tips: [
      { id: 'Bila mataf padat, tawaf boleh dilakukan di lantai 1 atau atap.', en: 'If the mataf is crowded, tawaf may be done on the first floor or roof.' },
    ],
  },
  {
    id: 'thawaf',
    hukum: 'rukun',
    counters: [{ key: 'thawaf', kind: 'thawaf' }],
    where: { id: 'Mataf, mengelilingi Ka’bah', en: 'The mataf, around the Ka’bah' },
    title: { id: 'Tawaf 7 putaran', en: 'Tawaf: 7 rounds' },
    intro: {
      id: 'Kelilingi Ka’bah 7 putaran dengan Ka’bah di sebelah kiri, mulai dan berakhir di garis Hajar Aswad. Ketuk penghitung setiap selesai satu putaran.',
      en: 'Circle the Ka’bah 7 times with it on your left, starting and ending at the Black Stone line. Tap the counter after each round.',
    },
    checks: [
      { id: 'Dalam keadaan suci (berwudu) dan menutup aurat', en: 'In a state of purity (wudu) and covering the awrah' },
      { id: 'Istilam (isyarat tangan kanan) setiap melewati Hajar Aswad', en: 'Istilam (gesture with the right hand) each time passing the Black Stone' },
    ],
    bacaan: [ISTILAM, RABBANA],
    tips: [
      { id: 'Pria disunnahkan raml (jalan cepat, langkah pendek) pada 3 putaran pertama bila memungkinkan.', en: 'Men should do raml (brisk short steps) in the first 3 rounds if possible.' },
      { id: 'Tidak ada doa khusus tiap putaran; berzikir dan berdoalah dengan bahasa apa saja.', en: 'There is no fixed prayer per round; make dhikr and dua in any language.' },
      { id: 'Bila ragu jumlah putaran, ambil yang lebih sedikit lalu sempurnakan.', en: 'If unsure of the count, take the lower number and complete it.' },
    ],
    dalil: {
      id: 'Doa "Rabbanā ātinā…" di antara Rukun Yamani dan Hajar Aswad: HR. Abu Dawud no. 1892 (hasan).',
      en: '"Rabbana atina…" between the Yemeni Corner and the Black Stone: Abu Dawud 1892 (hasan).',
    },
  },
  {
    id: 'shalat',
    hukum: 'sunnah',
    where: { id: 'Di belakang Maqam Ibrahim atau di mana saja di masjid', en: 'Behind Maqam Ibrahim or anywhere in the mosque' },
    title: { id: 'Salat 2 rakaat & minum zamzam', en: 'Two rak’ahs & Zamzam' },
    intro: {
      id: 'Tutup kembali bahu kanan, salat sunnah tawaf 2 rakaat, lalu minum air zamzam dan berdoa.',
      en: 'Cover the right shoulder, pray the two rak’ahs of tawaf, then drink Zamzam and make dua.',
    },
    checks: [
      { id: 'Pria menutup kembali bahu kanan', en: 'Men covered the right shoulder again' },
      { id: 'Salat 2 rakaat (Al-Kafirun & Al-Ikhlas)', en: 'Prayed two rak’ahs (Al-Kafirun & Al-Ikhlas)' },
      { id: 'Minum air zamzam dan berdoa sesuai hajat', en: 'Drank Zamzam and made dua for my needs' },
    ],
    tips: [
      { id: 'Jangan memaksakan salat tepat di belakang Maqam bila padat; di bagian mana pun masjid sah.', en: 'Do not force your way behind the Maqam when crowded; anywhere in the mosque is valid.' },
    ],
    dalil: {
      id: 'Surat yang dibaca: HR. Muslim no. 1218. "Air zamzam sesuai niat peminumnya": HR. Ibnu Majah no. 3062 (shahih).',
      en: 'Surahs recited: Muslim 1218. "Zamzam is for whatever it is drunk for": Ibn Majah 3062 (sahih).',
    },
  },
  {
    id: 'sai',
    hukum: 'rukun',
    counters: [{ key: 'sai', kind: 'sai' }],
    where: { id: 'Mas’a, antara bukit Shafa dan Marwah', en: 'The Mas’a, between Safa and Marwah' },
    title: { id: 'Sai 7 lintasan', en: "Sa'i: 7 laps" },
    intro: {
      id: 'Mulai dari Shafa dan berakhir di Marwah. Shafa → Marwah dihitung 1, Marwah → Shafa dihitung 1. Ketuk penghitung setiap tiba di ujung.',
      en: 'Start at Safa and end at Marwah. Safa → Marwah counts as 1, Marwah → Safa as 1. Tap the counter each time you reach an end.',
    },
    checks: [
      { id: 'Naik ke Shafa, membaca ayat lalu berzikir menghadap Ka’bah', en: 'Ascended Safa, recited the verse and made dhikr facing the Ka’bah' },
      { id: 'Pria berlari kecil di antara dua lampu hijau', en: 'Men jogged between the two green lights' },
      { id: 'Berzikir dan berdoa di Shafa dan Marwah', en: 'Made dhikr and dua at Safa and Marwah' },
    ],
    bacaan: [SHAFA, DZIKIR_SHAFA],
    tips: [
      { id: 'Sai tidak disyaratkan wudu, tetapi dianjurkan. Kursi roda/skuter tersedia di lantai atas.', en: 'Wudu is recommended but not required for sa’i. Wheelchairs/scooters are available upstairs.' },
    ],
  },
  {
    id: 'tahallul',
    hukum: 'rukun',
    where: { id: 'Setelah sai, di sekitar Marwah atau di hotel', en: 'After sa’i, near Marwah or at the hotel' },
    title: { id: 'Tahallul: cukur atau potong rambut', en: 'Tahallul: shave or trim' },
    intro: {
      id: 'Cukur atau pendekkan rambut. Dengan ini umrah Anda selesai dan seluruh larangan ihram berakhir.',
      en: 'Shave or shorten your hair. With this your Umrah is complete and all ihram restrictions end.',
    },
    checks: [
      { id: 'Pria: mencukur gundul (lebih utama) atau memendekkan rambut merata', en: 'Men: shaved the head (better) or shortened the hair evenly' },
      { id: 'Wanita: memotong ujung rambut kira-kira seruas jari', en: 'Women: cut about a fingertip’s length from the ends' },
    ],
    dalil: {
      id: 'Nabi ﷺ mendoakan rahmat bagi yang mencukur gundul tiga kali, lalu bagi yang memendekkan (HR. Bukhari no. 1727, Muslim no. 1301).',
      en: 'The Prophet ﷺ prayed for mercy for those who shaved three times, then for those who trimmed (Bukhari 1727, Muslim 1301).',
    },
  },
];

const ULAMA_BERULANG: Bi = {
  id: 'Ulama berbeda pendapat tentang mengulang umrah dalam satu perjalanan. Sebagian lebih mengutamakan memperbanyak tawaf sunah. Tanyakan pembimbing Anda.',
  en: 'Scholars differ on repeating Umrah within one trip. Some prefer more voluntary tawaf instead. Ask your guide.',
};

/**
 * Langkah yang berbeda bila umrah dimulai dari Makkah (umrah kedua): ihram diambil di tanah halal.
 * Urutan & id langkah sama dengan umrah dari miqat.
 */
const DARI_MAKKAH: Record<string, Partial<PendampingStep>> = {
  persiapan: {
    where: { id: 'Di hotel Makkah, sebelum berangkat ke tanah halal', en: 'At your Makkah hotel, before leaving for outside the Haram' },
    intro: {
      id: 'Pastikan umrah sebelumnya sudah tahallul. Mandi dan kenakan pakaian ihram di hotel, lalu berangkat ke Tan’im atau tempat lain di luar batas Tanah Haram.',
      en: 'Make sure you have completed tahallul of the previous Umrah. Bathe and put on ihram at the hotel, then go to Tan’im or another place outside the Haram boundary.',
    },
    checks: [
      { id: 'Umrah sebelumnya sudah selesai sampai tahallul', en: 'The previous Umrah is complete, including tahallul' },
      { id: 'Mandi sunnah ihram (juga bagi wanita haid/nifas)', en: 'Took the sunnah ihram bath (also for women in menses/postnatal bleeding)' },
      { id: 'Pria: dua kain ihram & sandal terbuka mata kaki', en: 'Men: two ihram sheets & sandals leaving the ankles bare' },
      { id: 'Wanita: pakaian menutup aurat, tanpa cadar dan sarung tangan', en: 'Women: clothing covering the awrah, without niqab or gloves' },
      { id: 'Kendaraan pergi dan pulang ke Tan’im sudah disiapkan', en: 'Transport to and from Tan’im is arranged' },
      { id: 'Izin umrah sudah ditanyakan ke pembimbing atau dicek di aplikasi Nusuk', en: 'Umrah permit checked with the guide or in the Nusuk app' },
    ],
    tips: [ULAMA_BERULANG, { id: 'Cukupkan istirahat dan minum lebih dulu, terutama bila umrah sebelumnya baru selesai.', en: 'Rest and drink enough first, especially if you have just finished the previous Umrah.' }],
  },
  niat: {
    where: { id: 'Di luar Tanah Haram: Tan’im (Masjid Aisyah), Ji’ranah, atau Hudaibiyah', en: 'Outside the Haram: Tan’im (Aisha Mosque), Ji’ranah or Hudaybiyah' },
    title: { id: 'Niat umrah di tanah halal', en: 'Intention of Umrah outside the Haram' },
    intro: {
      id: 'Anda tidak perlu kembali ke miqat kedatangan seperti Bir Ali. Cukup keluar dari batas Tanah Haram, lalu ucapkan niat umrah di sana. Yang terdekat adalah Tan’im. Jangan berniat dari hotel di Makkah.',
      en: 'You do not need to return to your arrival miqat such as Bir Ali. Just leave the Haram boundary and make the Umrah intention there. Tan’im is the nearest. Do not make the intention from your hotel in Makkah.',
    },
    checks: [
      { id: 'Sudah berada di luar batas Tanah Haram', en: 'I am outside the Haram boundary' },
      { id: 'Mengucapkan "Labbaika ‘umratan"', en: 'Said "Labbaika ‘umratan"' },
      { id: 'Memahami larangan ihram berlaku lagi sejak sekarang', en: 'I understand the ihram restrictions apply again from now' },
    ],
    dalil: {
      id: 'Nabi ﷺ memerintahkan Abdurrahman bin Abu Bakar mengantar Aisyah berumrah dari Tan’im (HR. Bukhari no. 1784, Muslim no. 1211).',
      en: 'The Prophet ﷺ told Abdur-Rahman ibn Abi Bakr to take Aisha for Umrah from Tan’im (Bukhari 1784, Muslim 1211).',
    },
    link: { to: '/ziyarah/tanim', label: { id: 'Lihat lokasi Masjid Aisyah (Tan’im)', en: 'See Aisha Mosque (Tan’im) location' } },
  },
  talbiyah: {
    where: { id: 'Perjalanan kembali ke Masjidil Haram', en: 'On the way back to Masjid al-Haram' },
    intro: {
      id: 'Bacalah talbiyah sepanjang perjalanan kembali hingga akan memulai tawaf. Hitungan tawaf dan sai umrah ini dimulai dari nol.',
      en: 'Keep reciting the talbiyah on the way back until you are about to start tawaf. Tawaf and sa’i counts for this Umrah start from zero.',
    },
    checks: [
      { id: 'Membaca talbiyah (pria bersuara keras, wanita pelan)', en: 'Recited the talbiyah (men aloud, women quietly)' },
      { id: 'Berwudu sebelum masuk Masjidil Haram', en: 'Made wudu before entering Masjid al-Haram' },
    ],
  },
  tahallul: {
    tips: [
      {
        id: 'Bila kepala sudah gundul dari umrah sebelumnya dan tidak ada rambut yang bisa dipotong, ulama berbeda pendapat apakah alat cukur tetap dilewatkan di kepala. Tanyakan pembimbing Anda.',
        en: 'If your head is already shaved from the previous Umrah and no hair is left to cut, scholars differ on whether to still pass the razor over it. Ask your guide.',
      },
    ],
  },
};
const UMRAH_DARI_MAKKAH = PENDAMPING_UMRAH.map((s) => ({ ...s, ...DARI_MAKKAH[s.id] }));

export const umrahSteps = (dariMakkah: boolean) => (dariMakkah ? UMRAH_DARI_MAKKAH : PENDAMPING_UMRAH);

/** Pilihan titik mulai sebelum umrah. */
export const MULAI_UMRAH: { id: Mulai; title: Bi; desc: Bi }[] = [
  { id: 'miqat', title: { id: 'Dari luar Makkah', en: 'From outside Makkah' }, desc: { id: 'Berniat di miqat, misalnya Bir Ali atau di pesawat', en: 'Intention at the miqat, e.g. Bir Ali or on the plane' } },
  { id: 'makkah', title: { id: 'Umrah kedua dari Makkah', en: 'Second Umrah from Makkah' }, desc: { id: 'Berniat di luar Tanah Haram, misalnya Tan’im (Masjid Aisyah)', en: 'Intention outside the Haram, e.g. Tan’im (Aisha Mosque)' } },
];

export const UCAPAN_SELESAI: Bacaan = {
  arabic: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ',
  latin: 'Taqabbalallāhu minnā wa minkum',
  meaning: { id: 'Semoga Allah menerima (amal) dari kami dan dari kalian.', en: 'May Allah accept (our deeds) from us and from you.' },
};

/** Saran setelah umrah selesai. */
export const SETELAH_UMRAH: Bi[] = [
  {
    id: 'Larangan ihram telah berakhir: Anda boleh berpakaian biasa, memakai wewangian, dan memotong kuku.',
    en: 'Ihram restrictions have ended: you may wear normal clothes, use perfume and clip your nails.',
  },
  {
    id: 'Perbanyak salat di Masjidil Haram: satu salat di sana lebih utama dari 100.000 salat di masjid lain (HR. Ibnu Majah no. 1406, shahih).',
    en: 'Pray often in Masjid al-Haram: one prayer there is better than 100,000 elsewhere (Ibn Majah 1406, sahih).',
  },
  {
    id: 'Isi waktu dengan tawaf sunnah, tilawah, dan doa; jaga adab di Tanah Haram.',
    en: 'Fill your time with voluntary tawaf, Quran recitation and dua; keep good manners in the Haram.',
  },
  {
    id: 'Sebelum meninggalkan Makkah, banyak ulama menganjurkan tawaf wada’ (perpisahan). Tanyakan pembimbing Anda.',
    en: 'Before leaving Makkah, many scholars recommend a farewell tawaf (wada’). Ask your guide.',
  },
];
