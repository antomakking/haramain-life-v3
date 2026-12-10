/**
 * Pendamping Haji: tuntunan langkah demi langkah saat jamaah melaksanakan haji,
 * untuk haji tamattu' (umum bagi jamaah Indonesia), ifrad, dan qiran.
 * Dalil merujuk Al-Qur'an dan hadits shahih (nomor sudah dicocokkan dengan teks hadits).
 */
import { DZIKIR_ARAFAH, ISTILAM, NIAT_HAJI, NIAT_UMRAH, RABBANA, SHAFA, TALBIYAH, type Bacaan } from './belajar';
import { DZIKIR_SHAFA } from './pendampingUmrah';
import type { Bi, Nusuk, PendampingStep } from './pendamping';

export const NUSUK_INFO: { id: Nusuk; title: Bi; desc: Bi }[] = [
  {
    id: 'tamattu',
    title: { id: "Tamattu'", en: "Tamattu'" },
    desc: {
      id: 'Umrah dahulu di bulan haji, bebas dari ihram, lalu berihram haji pada 8 Dzulhijjah. Wajib hadyu. Umumnya dipilih jamaah Indonesia.',
      en: 'Umrah first in the Hajj months, leave ihram, then enter ihram for Hajj on 8 Dhul-Hijjah. Hady is required. Most Indonesian pilgrims choose this.',
    },
  },
  {
    id: 'ifrad',
    title: { id: 'Ifrad', en: 'Ifrad' },
    desc: { id: 'Berihram untuk haji saja dari miqat dan tetap berihram sampai hari nahr. Tidak wajib hadyu.', en: 'Ihram for Hajj only from the miqat, remaining in ihram until the day of sacrifice. No hady required.' },
  },
  {
    id: 'qiran',
    title: { id: 'Qiran', en: 'Qiran' },
    desc: { id: 'Berihram untuk umrah dan haji sekaligus dari miqat, tetap berihram sampai hari nahr. Wajib hadyu.', en: 'Ihram for Umrah and Hajj together from the miqat, remaining in ihram until the day of sacrifice. Hady is required.' },
  },
];

const NIAT_QIRAN: Bacaan = {
  arabic: 'لَبَّيْكَ عُمْرَةً وَحَجًّا',
  latin: "Labbaika 'umratan wa ḥajjan",
  meaning: { id: 'Aku penuhi panggilan-Mu untuk umrah dan haji. (HR. Muslim no. 1232)', en: 'Here I am for Umrah and Hajj. (Muslim 1232)' },
};

const TAKBIR_LEMPAR: Bacaan = {
  arabic: 'اللَّهُ أَكْبَرُ',
  latin: 'Allāhu akbar',
  meaning: { id: 'Allah Maha Besar — diucapkan setiap melempar satu kerikil. (HR. Muslim no. 1218)', en: 'Allah is the Greatest — said with every pebble thrown. (Muslim 1218)' },
};

const JUMRAH_TIGA = (day: string) => [
  { key: `ula-${day}`, kind: 'lempar' as const, label: { id: 'Ula (Shughra)', en: 'Ula (Small)' } },
  { key: `wustha-${day}`, kind: 'lempar' as const, label: { id: 'Wustha', en: 'Wusta (Middle)' } },
  { key: `aqabah-${day}`, kind: 'lempar' as const, label: { id: 'Aqabah (Kubra)', en: 'Aqabah (Big)' } },
];

const CEK_TASYRIQ = [
  { id: 'Bermalam (mabit) di Mina', en: 'Stayed overnight (mabit) in Mina' },
  { id: 'Melempar setelah matahari tergelincir (waktu Zhuhur)', en: 'Threw after the sun passed its zenith (Dhuhr time)' },
  { id: 'Urutan: Ula → Wustha → Aqabah, masing-masing 7 kerikil sambil bertakbir', en: 'Order: Ula → Wusta → Aqabah, 7 pebbles each with takbir' },
  { id: 'Setelah Ula dan Wustha, menghadap kiblat dan berdoa panjang', en: 'After Ula and Wusta, faced the qiblah and made a long dua' },
];

const TIPS_TASYRIQ: Bi[] = [
  { id: 'Jamaah yang sakit atau lemah boleh mewakilkan lemparan; wakil melempar untuk dirinya dulu, baru untuk yang diwakili.', en: 'The sick or weak may delegate; the deputy throws for himself first, then for the one he represents.' },
  { id: 'Setelah Jumrah Aqabah tidak perlu berhenti untuk berdoa.', en: 'There is no stop for dua after Jumrah al-Aqabah.' },
];

const DALIL_TASYRIQ: Bi = {
  id: 'Melempar hari tasyriq setelah matahari tergelincir: HR. Muslim no. 1299, Bukhari no. 1746. Berdoa setelah Ula dan Wustha, tidak setelah Aqabah: HR. Bukhari no. 1751. Mabit di Mina: Nabi ﷺ hanya memberi izin kepada Abbas karena tugas memberi minum jamaah (HR. Bukhari no. 1634).',
  en: 'Throwing after midday on the tashriq days: Muslim 1299, Bukhari 1746. Dua after Ula and Wusta, not after Aqabah: Bukhari 1751. Staying in Mina: the Prophet ﷺ only excused Abbas for his duty of giving water (Bukhari 1634).',
};

export const PENDAMPING_HAJI: PendampingStep[] = [
  {
    id: 'persiapan',
    hukum: 'persiapan',
    when: { id: 'Sebelum puncak haji', en: 'Before the peak days' },
    where: { id: 'Di pemondokan Makkah', en: 'At your lodging in Makkah' },
    title: { id: 'Bersiap menuju puncak haji', en: 'Prepare for the peak days' },
    intro: {
      id: 'Pastikan Anda paham jenis haji yang dipilih dan siapkan perlengkapan untuk Arafah, Muzdalifah, dan Mina (Armuzna).',
      en: 'Make sure you understand your type of Hajj and prepare your kit for Arafah, Muzdalifah and Mina.',
    },
    checks: [
      { id: 'Memahami manasik dan jenis haji yang dipilih', en: 'I understand the rites and my type of Hajj' },
      { id: 'Tas Armuzna: kain ihram cadangan, sandal, obat pribadi, botol semprot, kantong kerikil', en: 'Armuzna bag: spare ihram, sandals, personal medicine, spray bottle, pebble pouch' },
      { id: 'Mencatat nomor maktab/tenda dan membawa kartu identitas haji', en: 'Noted my maktab/tent number and carry my Hajj ID card' },
      { id: 'Menjaga kesehatan: cukup istirahat dan minum', en: 'Kept healthy: enough rest and water' },
    ],
    tips: [
      { id: 'Ikuti jadwal dan arahan petugas kloter/maktab; keselamatan jiwa didahulukan.', en: 'Follow the schedule and instructions of your group officials; safety comes first.' },
    ],
  },
  {
    id: 'umrah-tamattu',
    nusuk: ['tamattu'],
    hukum: 'rukun',
    when: { id: 'Di bulan haji, sebelum 8 Dzulhijjah', en: 'In the Hajj months, before 8 Dhul-Hijjah' },
    where: { id: 'Miqat → Masjidil Haram', en: 'Miqat → Masjid al-Haram' },
    title: { id: "Umrah tamattu'", en: "Tamattu' Umrah" },
    intro: {
      id: 'Berihram umrah dari miqat, lalu selesaikan thawaf, sa’i, dan tahallul. Setelah itu Anda bebas dari ihram sampai 8 Dzulhijjah.',
      en: 'Enter ihram for Umrah at the miqat, then complete tawaf, sa’i and tahallul. You are then free from ihram until 8 Dhul-Hijjah.',
    },
    checks: [
      { id: 'Berniat umrah di miqat: "Labbaika ‘umratan"', en: 'Intended Umrah at the miqat: "Labbaika ‘umratan"' },
      { id: 'Menyelesaikan thawaf, sa’i, dan tahallul', en: 'Completed tawaf, sa’i and tahallul' },
      { id: 'Bebas dari ihram, menunggu 8 Dzulhijjah di Makkah', en: 'Out of ihram, waiting in Makkah for 8 Dhul-Hijjah' },
    ],
    bacaan: [NIAT_UMRAH],
    link: { to: '/pendamping-umrah', label: { id: 'Tuntunan umrah langkah demi langkah', en: 'Step-by-step Umrah guide' } },
    dalil: {
      id: '"Barang siapa mengerjakan umrah sebelum haji (tamattu’), wajib menyembelih hadyu yang mudah didapat." (QS. Al-Baqarah: 196)',
      en: '"Whoever performs Umrah followed by Hajj (tamattu’) must offer whatever sacrificial animal is obtainable." (Al-Baqarah 2:196)',
    },
  },
  {
    id: 'ihram-haji-miqat',
    nusuk: ['ifrad', 'qiran'],
    hukum: 'rukun',
    when: { id: 'Saat tiba di miqat', en: 'On reaching the miqat' },
    where: { id: 'Miqat → Masjidil Haram', en: 'Miqat → Masjid al-Haram' },
    title: { id: 'Ihram haji & thawaf qudum', en: 'Hajj ihram & arrival tawaf' },
    intro: {
      id: 'Berniat haji (ifrad) atau umrah dan haji sekaligus (qiran) di miqat. Anda tetap berihram sampai hari nahr. Setibanya di Makkah, lakukan thawaf qudum (kedatangan).',
      en: 'Intend Hajj (ifrad) or Umrah and Hajj together (qiran) at the miqat. You stay in ihram until the day of sacrifice. On arrival in Makkah, perform the arrival tawaf (qudum).',
    },
    checks: [
      { id: 'Ifrad: berniat "Labbaika ḥajjan"', en: 'Ifrad: intended "Labbaika hajjan"', nusuk: ['ifrad'] },
      { id: 'Qiran: berniat "Labbaika ‘umratan wa ḥajjan"', en: 'Qiran: intended "Labbaika ‘umratan wa hajjan"', nusuk: ['qiran'] },
      { id: 'Thawaf qudum 7 putaran (sunnah)', en: 'Arrival tawaf, 7 rounds (sunnah)' },
      { id: 'Boleh langsung sa’i haji setelahnya; bila sudah, tidak perlu sa’i lagi setelah thawaf ifadhah', en: 'You may do the Hajj sa’i right after; if so, no sa’i is needed after tawaf al-ifadah' },
      { id: 'Tidak bertahallul; tetap berihram sampai 10 Dzulhijjah', en: 'No tahallul; stay in ihram until 10 Dhul-Hijjah' },
    ],
    counters: [{ key: 'qudum', kind: 'thawaf', optional: true }],
    bacaan: [NIAT_HAJI, NIAT_QIRAN, TALBIYAH],
  },
  {
    id: 'tarwiyah',
    hukum: 'sunnah',
    when: { id: '8 Dzulhijjah · Hari Tarwiyah', en: '8 Dhul-Hijjah · Day of Tarwiyah' },
    where: { id: 'Makkah → Mina', en: 'Makkah → Mina' },
    title: { id: 'Berangkat ke Mina', en: 'Go to Mina' },
    intro: {
      id: "Jamaah tamattu' berihram haji dari pemondokan. Semua jamaah menuju Mina, shalat di sana dan bermalam sampai pagi 9 Dzulhijjah.",
      en: "Tamattu' pilgrims enter ihram for Hajj from their lodging. Everyone goes to Mina, prays there and stays until the morning of 9 Dhul-Hijjah.",
    },
    checks: [
      { id: 'Mandi, memakai ihram, lalu berniat "Labbaika ḥajjan"', en: 'Bathed, wore ihram, then intended "Labbaika hajjan"', nusuk: ['tamattu'] },
      { id: 'Memperbanyak talbiyah', en: 'Recited the talbiyah often' },
      { id: 'Shalat Zhuhur, Ashar, Maghrib, Isya, Subuh di Mina (qashar tanpa jamak)', en: 'Prayed Dhuhr, Asr, Maghrib, Isha and Fajr in Mina (shortened, not combined)' },
    ],
    bacaan: [NIAT_HAJI, TALBIYAH],
    tips: [
      { id: 'Sebagian rombongan Indonesia langsung diberangkatkan ke Arafah pada 8 Dzulhijjah; ikuti jadwal rombongan Anda.', en: 'Some Indonesian groups go straight to Arafah on 8 Dhul-Hijjah; follow your group’s schedule.' },
    ],
    dalil: {
      id: 'Hari tarwiyah para sahabat berihram haji lalu ke Mina, dan Nabi ﷺ shalat Zhuhur, Ashar, Maghrib, Isya, dan Subuh di sana (HR. Muslim no. 1218). Shalat dua rakaat di Mina: HR. Bukhari no. 1082.',
      en: 'On the day of tarwiyah the Companions entered ihram for Hajj and went to Mina, where the Prophet ﷺ prayed Dhuhr, Asr, Maghrib, Isha and Fajr (Muslim 1218). Two rak’ahs in Mina: Bukhari 1082.',
    },
  },
  {
    id: 'arafah',
    hukum: 'rukun',
    when: { id: '9 Dzulhijjah · Hari Arafah', en: '9 Dhul-Hijjah · Day of Arafah' },
    where: { id: 'Padang Arafah', en: 'The plain of Arafah' },
    title: { id: 'Wukuf di Arafah', en: 'Standing at Arafah' },
    intro: {
      id: 'Inilah inti haji. Berada di Arafah sejak matahari tergelincir hingga terbenam, dengan memperbanyak doa, dzikir, dan istighfar.',
      en: 'This is the heart of Hajj. Be in Arafah from midday until sunset, making plenty of dua, dhikr and seeking forgiveness.',
    },
    checks: [
      { id: 'Memastikan berada di dalam batas Arafah', en: 'Made sure I am within the boundaries of Arafah' },
      { id: 'Shalat Zhuhur & Ashar dijamak taqdim dan diqashar (satu adzan, dua iqamah)', en: 'Prayed Dhuhr & Asr combined early and shortened (one adhan, two iqamahs)' },
      { id: 'Berdoa menghadap kiblat sambil mengangkat tangan hingga matahari terbenam', en: 'Made dua facing the qiblah with raised hands until sunset' },
      { id: 'Tidak berpuasa Arafah (bagi jamaah haji)', en: 'Not fasting on Arafah (for pilgrims)' },
    ],
    bacaan: [DZIKIR_ARAFAH, TALBIYAH],
    tips: [
      { id: 'Tidak perlu memaksakan naik ke Jabal Rahmah; seluruh Arafah adalah tempat wukuf.', en: 'No need to climb Jabal al-Rahmah; all of Arafah is a place of standing.' },
      { id: 'Jangan meninggalkan Arafah sebelum matahari terbenam.', en: 'Do not leave Arafah before sunset.' },
    ],
    dalil: {
      id: '"Haji itu (wukuf di) Arafah" (HR. Tirmidzi no. 889, Ibnu Majah no. 3015, shahih). Jamak di Arafah: HR. Muslim no. 1218. Doa terbaik di hari Arafah: HR. Tirmidzi no. 3585 (hasan). Nabi ﷺ tidak berpuasa saat wukuf: HR. Bukhari no. 1988.',
      en: '"Hajj is Arafah" (Tirmidhi 889, Ibn Majah 3015, sahih). Combining prayers at Arafah: Muslim 1218. Best dua on Arafah: Tirmidhi 3585 (hasan). The Prophet ﷺ did not fast at Arafah: Bukhari 1988.',
    },
  },
  {
    id: 'muzdalifah',
    hukum: 'wajib',
    when: { id: 'Malam 10 Dzulhijjah', en: 'Night of 10 Dhul-Hijjah' },
    where: { id: 'Muzdalifah', en: 'Muzdalifah' },
    title: { id: 'Mabit di Muzdalifah', en: 'Overnight at Muzdalifah' },
    intro: {
      id: 'Setelah matahari terbenam, berangkat dengan tenang ke Muzdalifah. Shalat Maghrib dan Isya di sana, bermalam, lalu berdzikir setelah Subuh.',
      en: 'After sunset, proceed calmly to Muzdalifah. Pray Maghrib and Isha there, spend the night, then make dhikr after Fajr.',
    },
    checks: [
      { id: 'Shalat Maghrib & Isya dijamak (Isya diqashar), satu adzan dua iqamah', en: 'Prayed Maghrib & Isha combined (Isha shortened), one adhan two iqamahs' },
      { id: 'Bermalam dan beristirahat', en: 'Spent the night and rested' },
      { id: 'Mengumpulkan 7 kerikil sebesar kacang untuk Jumrah Aqabah', en: 'Collected 7 chickpea-sized pebbles for Jumrah al-Aqabah' },
      { id: 'Shalat Subuh di awal waktu, berdoa menghadap kiblat sampai langit terang', en: 'Prayed Fajr early, made dua facing the qiblah until the sky was bright' },
      { id: 'Berangkat ke Mina sebelum matahari terbit', en: 'Left for Mina before sunrise' },
    ],
    tips: [
      { id: 'Lansia, wanita, dan yang lemah boleh berangkat ke Mina setelah tengah malam.', en: 'The elderly, women and the weak may leave for Mina after midnight.' },
      { id: 'Skema melintas (murur) bagi jamaah uzur mengikuti kebijakan petugas dan fatwa ulama yang dipegang rombongan Anda.', en: 'The pass-through (murur) scheme for excused pilgrims follows your officials’ policy and the fatwa your group follows.' },
      { id: 'Kerikil boleh diambil di mana saja, tidak harus di Muzdalifah.', en: 'Pebbles may be picked up anywhere, not only in Muzdalifah.' },
    ],
    dalil: {
      id: 'Jamak di Muzdalifah dan dzikir di Masy’aril Haram hingga terang: HR. Muslim no. 1218. Izin bagi Saudah berangkat lebih awal: HR. Bukhari no. 1680, Muslim no. 1290. Kerikil sebesar kerikil ketapel (khadzf): HR. Muslim no. 1282.',
      en: 'Combining at Muzdalifah and dhikr at al-Mash’ar al-Haram until bright: Muslim 1218. Permission for Sawdah to leave early: Bukhari 1680, Muslim 1290. Pebbles the size of sling stones (khadhf): Muslim 1282.',
    },
  },
  {
    id: 'aqabah',
    hukum: 'wajib',
    when: { id: '10 Dzulhijjah · Hari Nahr (Idul Adha)', en: '10 Dhul-Hijjah · Day of Sacrifice (Eid)' },
    where: { id: 'Jamarat, Mina', en: 'The Jamarat, Mina' },
    title: { id: 'Melempar Jumrah Aqabah', en: 'Stone Jumrah al-Aqabah' },
    intro: {
      id: 'Lempar Jumrah Aqabah dengan 7 kerikil satu per satu sambil bertakbir. Talbiyah berhenti saat mulai melempar. Ketuk penghitung setiap satu lemparan.',
      en: 'Throw 7 pebbles one by one at Jumrah al-Aqabah with takbir. The talbiyah stops when you start throwing. Tap the counter for every throw.',
    },
    checks: [
      { id: 'Berhenti bertalbiyah', en: 'Stopped the talbiyah' },
      { id: 'Melempar satu per satu, kerikil masuk ke dalam kolam jumrah', en: 'Threw one by one, each pebble landing in the basin' },
    ],
    counters: [{ key: 'aqabah-10', kind: 'lempar' }],
    bacaan: [TAKBIR_LEMPAR],
    tips: [
      { id: 'Waktu utama pagi (dhuha); bila padat boleh sore atau malam hari. Ikuti jadwal lempar rombongan.', en: 'The best time is the forenoon; if crowded, the afternoon or night is allowed. Follow your group’s throwing schedule.' },
    ],
    dalil: {
      id: 'Bertakbir setiap lemparan: HR. Muslim no. 1218. Nabi ﷺ terus bertalbiyah hingga melempar Jumrah Aqabah: HR. Bukhari no. 1683, Muslim no. 1281.',
      en: 'Takbir with every throw: Muslim 1218. The Prophet ﷺ kept saying the talbiyah until he threw at Jumrah al-Aqabah: Bukhari 1683, Muslim 1281.',
    },
  },
  {
    id: 'hadyu',
    nusuk: ['tamattu', 'qiran'],
    hukum: 'wajib',
    when: { id: '10 Dzulhijjah atau hari tasyriq', en: '10 Dhul-Hijjah or the tashriq days' },
    where: { id: 'Melalui lembaga resmi / rumah potong', en: 'Through an official body / slaughterhouse' },
    title: { id: 'Menyembelih hadyu', en: 'Offer the hady' },
    intro: {
      id: "Jamaah tamattu' dan qiran wajib menyembelih hadyu (seekor kambing atau sepertujuh unta/sapi). Umumnya dibayarkan melalui lembaga resmi.",
      en: "Tamattu' and qiran pilgrims must offer a hady (a sheep or a seventh of a camel/cow). It is usually paid through an official body.",
    },
    checks: [
      { id: 'Hadyu sudah dibayar/disembelih', en: 'The hady has been paid/slaughtered' },
      { id: 'Bila tidak mampu: berpuasa 3 hari selama haji dan 7 hari setelah pulang', en: 'If unable: fast 3 days during Hajj and 7 days after returning home' },
    ],
    dalil: {
      id: 'QS. Al-Baqarah: 196. Nabi ﷺ menyembelih hadyu di Mina pada hari nahr (HR. Muslim no. 1218).',
      en: 'Al-Baqarah 2:196. The Prophet ﷺ slaughtered his hady in Mina on the day of sacrifice (Muslim 1218).',
    },
  },
  {
    id: 'tahallul-awal',
    hukum: 'wajib',
    when: { id: '10 Dzulhijjah', en: '10 Dhul-Hijjah' },
    where: { id: 'Mina atau pemondokan', en: 'Mina or your lodging' },
    title: { id: 'Cukur & tahallul awal', en: 'Shave & first release' },
    intro: {
      id: 'Cukur gundul atau pendekkan rambut. Setelah melempar Aqabah dan bercukur, semua larangan ihram gugur kecuali hubungan suami-istri.',
      en: 'Shave or shorten your hair. After stoning Aqabah and shaving, all ihram restrictions end except marital relations.',
    },
    checks: [
      { id: 'Pria: cukur gundul (lebih utama) atau memendekkan rambut', en: 'Men: shaved the head (better) or shortened the hair' },
      { id: 'Wanita: memotong ujung rambut kira-kira seruas jari', en: 'Women: cut about a fingertip’s length' },
      { id: 'Berganti pakaian biasa', en: 'Changed into normal clothes' },
    ],
    tips: [
      { id: 'Urutan amalan hari nahr (lempar, sembelih, cukur, thawaf) boleh tertukar.', en: 'The order of the day’s rites (stoning, sacrifice, shaving, tawaf) may be changed.' },
    ],
    dalil: {
      id: 'Doa Nabi ﷺ bagi yang bercukur: HR. Bukhari no. 1727, Muslim no. 1301. "Lakukan, tidak mengapa" bagi yang mendahulukan/mengakhirkan: HR. Bukhari no. 1736, Muslim no. 1306. Aisyah memakaikan wewangian kepada Nabi ﷺ untuk tahallul sebelum thawaf: HR. Bukhari no. 1539.',
      en: 'The Prophet’s ﷺ dua for those who shave: Bukhari 1727, Muslim 1301. "Do it, no harm" for changing the order: Bukhari 1736, Muslim 1306. Aisha perfumed the Prophet ﷺ for his release before tawaf: Bukhari 1539.',
    },
  },
  {
    id: 'ifadhah',
    hukum: 'rukun',
    when: { id: '10 Dzulhijjah atau sesudahnya', en: '10 Dhul-Hijjah or later' },
    where: { id: 'Masjidil Haram', en: 'Masjid al-Haram' },
    title: { id: "Thawaf ifadhah & sa'i haji", en: "Tawaf al-ifadah & Hajj sa'i" },
    intro: {
      id: "Thawaf ifadhah 7 putaran adalah rukun haji, lalu sa'i haji. Setelah itu seluruh larangan ihram berakhir (tahallul tsani).",
      en: "Tawaf al-ifadah (7 rounds) is a pillar of Hajj, followed by the Hajj sa'i. After that, all ihram restrictions end (second release).",
    },
    checks: [
      { id: 'Thawaf 7 putaran dalam keadaan suci', en: 'Tawaf of 7 rounds in a state of purity' },
      { id: 'Shalat 2 rakaat dan minum zamzam', en: 'Prayed two rak’ahs and drank Zamzam' },
      { id: "Sa'i 7 lintasan dari Shafa ke Marwah", en: "Sa'i of 7 laps from Safa to Marwah", nusuk: ['tamattu'] },
      { id: "Sa'i haji, bila belum dilakukan setelah thawaf qudum", en: "Hajj sa'i, if not done after the arrival tawaf", nusuk: ['ifrad', 'qiran'] },
      { id: 'Kembali ke Mina untuk bermalam', en: 'Returned to Mina for the night' },
    ],
    counters: [
      { key: 'ifadhah', kind: 'thawaf', label: { id: 'Thawaf', en: 'Tawaf' } },
      { key: 'sai-haji', kind: 'sai', label: { id: "Sa'i", en: "Sa'i" }, optional: ['ifrad', 'qiran'] },
    ],
    bacaan: [ISTILAM, RABBANA, SHAFA, DZIKIR_SHAFA],
    tips: [
      { id: 'Wanita yang haid menunggu suci untuk thawaf ifadhah.', en: 'A menstruating woman waits until she is pure to perform tawaf al-ifadah.' },
      { id: 'Thawaf ifadhah boleh diakhirkan setelah hari tasyriq bila padat.', en: 'Tawaf al-ifadah may be delayed until after the tashriq days if crowded.' },
    ],
    dalil: {
      id: '"Dan hendaklah mereka melakukan thawaf di sekeliling Rumah Tua (Ka’bah)." (QS. Al-Hajj: 29). Nabi ﷺ thawaf ifadhah pada hari nahr: HR. Muslim no. 1218.',
      en: '"And let them circle the Ancient House." (Al-Hajj 22:29). The Prophet ﷺ performed tawaf al-ifadah on the day of sacrifice: Muslim 1218.',
    },
  },
  {
    id: 'tasyriq-11',
    hukum: 'wajib',
    when: { id: '11 Dzulhijjah · Hari tasyriq', en: '11 Dhul-Hijjah · Tashriq day' },
    where: { id: 'Mina & Jamarat', en: 'Mina & the Jamarat' },
    title: { id: 'Melempar tiga jumrah (hari ke-1)', en: 'Stone the three jamarat (day 1)' },
    intro: {
      id: 'Bermalam di Mina dan melempar ketiga jumrah setelah matahari tergelincir: Ula, Wustha, lalu Aqabah, masing-masing 7 kerikil.',
      en: 'Stay in Mina and stone all three jamarat after midday: Ula, Wusta, then Aqabah, 7 pebbles each.',
    },
    checks: CEK_TASYRIQ,
    counters: JUMRAH_TIGA('11'),
    bacaan: [TAKBIR_LEMPAR],
    tips: TIPS_TASYRIQ,
    dalil: DALIL_TASYRIQ,
  },
  {
    id: 'tasyriq-12',
    hukum: 'wajib',
    when: { id: '12 Dzulhijjah · Hari tasyriq', en: '12 Dhul-Hijjah · Tashriq day' },
    where: { id: 'Mina & Jamarat', en: 'Mina & the Jamarat' },
    title: { id: 'Melempar tiga jumrah (hari ke-2)', en: 'Stone the three jamarat (day 2)' },
    intro: {
      id: 'Lempar ketiga jumrah seperti kemarin. Bila ingin nafar awal, tinggalkan Mina sebelum matahari terbenam.',
      en: 'Stone the three jamarat as yesterday. For the early departure (nafr awwal), leave Mina before sunset.',
    },
    checks: [...CEK_TASYRIQ.slice(1), { id: 'Memutuskan nafar awal (keluar Mina sebelum maghrib) atau nafar tsani', en: 'Decided on early departure (before sunset) or staying for the 13th' }],
    counters: JUMRAH_TIGA('12'),
    bacaan: [TAKBIR_LEMPAR],
    tips: TIPS_TASYRIQ,
    dalil: {
      id: '"Barang siapa ingin cepat berangkat (dari Mina) setelah dua hari, tidak ada dosa baginya; dan barang siapa ingin menangguhkan, tidak ada dosa pula baginya." (QS. Al-Baqarah: 203)',
      en: '"Whoever hastens to leave (Mina) after two days, there is no sin upon him; and whoever delays, there is no sin upon him." (Al-Baqarah 2:203)',
    },
  },
  {
    id: 'tasyriq-13',
    hukum: 'wajib',
    when: { id: '13 Dzulhijjah · Nafar tsani', en: '13 Dhul-Hijjah · Late departure' },
    where: { id: 'Mina & Jamarat', en: 'Mina & the Jamarat' },
    title: { id: 'Melempar tiga jumrah (hari ke-3)', en: 'Stone the three jamarat (day 3)' },
    intro: {
      id: 'Bagi yang tetap di Mina pada malam 13 (nafar tsani): lempar ketiga jumrah lagi setelah matahari tergelincir, lalu meninggalkan Mina.',
      en: 'For those who stayed in Mina on the night of the 13th: stone the three jamarat again after midday, then leave Mina.',
    },
    checks: CEK_TASYRIQ,
    counters: JUMRAH_TIGA('13'),
    bacaan: [TAKBIR_LEMPAR],
    skippable: { id: 'Saya nafar awal, lewati hari ini', en: 'I left early (nafr awwal), skip this day' },
    tips: TIPS_TASYRIQ,
    dalil: DALIL_TASYRIQ,
  },
  {
    id: 'wada',
    hukum: 'wajib',
    when: { id: 'Sebelum meninggalkan Makkah', en: 'Before leaving Makkah' },
    where: { id: 'Masjidil Haram', en: 'Masjid al-Haram' },
    title: { id: "Thawaf wada'", en: 'Farewell tawaf' },
    intro: {
      id: "Thawaf perpisahan 7 putaran tanpa sa'i, menjadi amalan terakhir sebelum meninggalkan Makkah.",
      en: "A farewell tawaf of 7 rounds without sa'i, as your last act before leaving Makkah.",
    },
    checks: [
      { id: 'Thawaf 7 putaran dalam keadaan suci', en: 'Tawaf of 7 rounds in a state of purity' },
      { id: 'Langsung bersiap pulang/berangkat setelahnya', en: 'Prepared to leave right afterwards' },
    ],
    counters: [{ key: 'wada', kind: 'thawaf' }],
    bacaan: [ISTILAM, RABBANA],
    tips: [{ id: 'Wanita haid atau nifas tidak wajib thawaf wada’.', en: 'Menstruating or postnatal women are excused from the farewell tawaf.' }],
    dalil: {
      id: 'Manusia diperintahkan menjadikan akhir urusannya di Baitullah, kecuali diberi keringanan bagi wanita haid: HR. Bukhari no. 1755, Muslim no. 1327 & 1328.',
      en: 'People were ordered to make their last act at the House, except that menstruating women were excused: Bukhari 1755, Muslim 1327 & 1328.',
    },
  },
];

/** Langkah sesuai jenis haji. */
export function hajiSteps(nusuk: Nusuk): PendampingStep[] {
  return PENDAMPING_HAJI.filter((s) => !s.nusuk || s.nusuk.includes(nusuk));
}

export const HAJI_MABRUR: Bi = {
  id: '"Haji mabrur tidak ada balasan baginya selain surga." (HR. Bukhari no. 1773, Muslim no. 1349)',
  en: '"An accepted Hajj has no reward but Paradise." (Bukhari 1773, Muslim 1349)',
};

export const SETELAH_HAJI: Bi[] = [
  { id: 'Seluruh larangan ihram telah berakhir sejak tahallul tsani.', en: 'All ihram restrictions ended with the second release.' },
  { id: 'Jaga amalan dan akhlak sepulang haji; tanda haji mabrur adalah menjadi pribadi yang lebih baik.', en: 'Keep up your worship and character after Hajj; a sign of an accepted Hajj is becoming a better person.' },
  { id: 'Bila belum, laksanakan puasa 7 hari setelah pulang bagi yang tidak mampu hadyu.', en: 'If applicable, fast the 7 days after returning home for those unable to offer a hady.' },
  { id: 'Manfaatkan sisa waktu di Tanah Suci untuk shalat berjamaah dan ziarah.', en: 'Use your remaining time in the Holy Land for congregational prayers and visits.' },
];
