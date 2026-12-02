/**
 * Koleksi Dzikir & Doa.
 *
 * Prinsip: setiap bacaan bersumber dari Al-Qur'an atau hadits yang dinilai shahih/hasan
 * oleh para ulama hadits (Bukhari, Muslim, dan kitab Sunan dengan penilaian ulama seperti
 * Al-Albani). Atsar sahabat ditandai "atsar". Penomoran: Fath Al-Bari (Bukhari),
 * Fu'ad 'Abdul Baqi (Muslim), dan penomoran umum kitab Sunan.
 */
import { AYAT_KURSI } from './dhikr';

export interface Doa {
  id: string;
  title: string;
  arabic?: string;
  latin?: string;
  arti: string;
  ref: string;
  /** Jumlah bacaan yang dianjurkan (penghitung muncul bila > 1). */
  count?: number;
  /** Keutamaan / keterangan. */
  note?: string;
}

export interface DoaCategory {
  id: string;
  title: string;
  emoji: string;
  desc: string;
  items: Doa[];
  /** Kartu lebar di bagian atas. */
  wide?: boolean;
}

const KURSI_AR = AYAT_KURSI.arabic[0];
const KURSI_ARTI = AYAT_KURSI.meaning.id;

const IKHLAS = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ';
const FALAQ = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ';
const NAS = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ';
const QUL_ARTI =
  'Al-Ikhlas: “Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung. Dia tidak beranak dan tidak diperanakkan, dan tidak ada sesuatu pun yang setara dengan-Nya.” Al-Falaq: berlindung kepada Rabb waktu subuh dari kejahatan makhluk, malam yang gelap, tukang sihir, dan pendengki. An-Nas: berlindung kepada Rabb, Raja, dan Ilah manusia dari kejahatan bisikan setan dari golongan jin dan manusia.';

const SAYYIDUL_AR =
  'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ';
const SAYYIDUL_LATIN =
  "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana ‘abduka, wa ana ‘alā ‘ahdika wa wa‘dika mastaṭa‘tu, a‘ūżu bika min syarri mā ṣana‘tu, abū’u laka bini‘matika ‘alayya, wa abū’u biżanbī faghfir lī, fa innahū lā yaghfiruż żunūba illā anta";
const SAYYIDUL_ARTI =
  'Ya Allah, Engkaulah Rabbku, tiada ilah yang berhak disembah selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan mengakui dosaku, maka ampunilah aku, karena tidak ada yang mengampuni dosa selain Engkau.';

const AFWA_AR =
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي';
const AFWA_ARTI =
  'Ya Allah, aku memohon ampunan dan keselamatan di dunia dan akhirat. Ya Allah, aku memohon ampunan dan keselamatan dalam agama, dunia, keluarga, dan hartaku. Ya Allah, tutupilah auratku dan tenteramkanlah rasa takutku. Ya Allah, jagalah aku dari depan, belakang, kanan, kiri, dan atasku. Aku berlindung dengan keagungan-Mu agar tidak dicelakakan dari bawahku.';

const ALIM_AR =
  'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ';
const ALIM_ARTI =
  'Ya Allah, Yang Mengetahui yang gaib dan yang nyata, Pencipta langit dan bumi, Rabb dan Penguasa segala sesuatu. Aku bersaksi tiada ilah yang berhak disembah selain Engkau. Aku berlindung kepada-Mu dari keburukan diriku dan dari keburukan setan serta ajakannya kepada syirik.';

const BISMILLAH_AR = 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ';
const HAYYU_AR = 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ';
const TAHLIL_AR = 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ';
const TAHLIL_LATIN = 'Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu, wa huwa ‘alā kulli syai’in qadīr';
const TAHLIL_ARTI = 'Tiada ilah yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.';

const ATINA_AR = 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ';
const ATINA_LATIN = 'Rabbanā ātinā fid-dunyā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā ‘ażāban-nār';
const ATINA_ARTI = 'Ya Rabb kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.';

const ISTIRJA_AR = 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي وَأَخْلِفْ لِي خَيْرًا مِنْهَا';
const ISTIRJA_LATIN = 'Innā lillāhi wa innā ilaihi rāji‘ūn, Allāhumma’jurnī fī muṣībatī wa akhlif lī khairan minhā';
const ISTIRJA_ARTI = 'Sesungguhnya kami milik Allah dan kepada-Nya kami kembali. Ya Allah, berilah aku pahala dalam musibahku dan gantikanlah untukku yang lebih baik darinya.';

export const DOA_CATEGORIES: DoaCategory[] = [
  {
    id: 'quran',
    title: 'Doa-doa Pilihan dari Al-Qur’an',
    emoji: '📖',
    desc: 'Doa para nabi dan orang shalih yang diabadikan Allah',
    wide: true,
    items: [
      { id: 'q-atina', title: 'Kebaikan dunia & akhirat', arabic: ATINA_AR, latin: ATINA_LATIN, arti: ATINA_ARTI, ref: 'QS. Al-Baqarah: 201', note: 'Doa yang paling sering dibaca Rasulullah ﷺ (HR. Bukhari no. 6389, Muslim no. 2690).' },
      {
        id: 'q-286',
        title: 'Jangan bebani kami di luar kemampuan',
        arabic: 'رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
        latin: 'Rabbanā lā tu’ākhiżnā in nasīnā au akhṭa’nā, rabbanā wa lā taḥmil ‘alainā iṣran kamā ḥamaltahū ‘alal-lażīna min qablinā, rabbanā wa lā tuḥammilnā mā lā ṭāqata lanā bih, wa‘fu ‘annā waghfir lanā warḥamnā, anta maulānā fanṣurnā ‘alal-qaumil-kāfirīn',
        arti: 'Ya Rabb kami, janganlah Engkau hukum kami jika kami lupa atau tersalah. Ya Rabb kami, janganlah Engkau bebankan kepada kami beban berat sebagaimana Engkau bebankan kepada orang-orang sebelum kami. Ya Rabb kami, janganlah Engkau pikulkan kepada kami apa yang tidak sanggup kami memikulnya. Maafkanlah kami, ampunilah kami, dan rahmatilah kami. Engkaulah pelindung kami, maka tolonglah kami menghadapi orang-orang kafir.',
        ref: 'QS. Al-Baqarah: 286',
        note: 'Siapa membaca dua ayat terakhir Al-Baqarah di malam hari, keduanya mencukupinya (HR. Bukhari no. 5009, Muslim no. 808).',
      },
      {
        id: 'q-ali-imran-8',
        title: 'Keteguhan hati di atas hidayah',
        arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً ۚ إِنَّكَ أَنْتَ الْوَهَّابُ',
        latin: 'Rabbanā lā tuzigh qulūbanā ba‘da iż hadaitanā wa hab lanā min ladunka raḥmah, innaka antal-wahhāb',
        arti: 'Ya Rabb kami, janganlah Engkau condongkan hati kami kepada kesesatan setelah Engkau beri kami petunjuk, dan karuniakanlah kepada kami rahmat dari sisi-Mu. Sesungguhnya Engkau Maha Pemberi.',
        ref: 'QS. Ali ‘Imran: 8',
      },
      {
        id: 'q-adam',
        title: 'Doa taubat Nabi Adam',
        arabic: 'رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',
        latin: 'Rabbanā ẓalamnā anfusanā wa il lam taghfir lanā wa tarḥamnā lanakūnanna minal-khāsirīn',
        arti: 'Ya Rabb kami, kami telah menzalimi diri kami sendiri. Jika Engkau tidak mengampuni dan merahmati kami, niscaya kami termasuk orang-orang yang merugi.',
        ref: 'QS. Al-A’raf: 23',
      },
      {
        id: 'q-ibrahim',
        title: 'Doa Nabi Ibrahim untuk shalat & keturunan',
        arabic: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ ۝ رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
        latin: 'Rabbij‘alnī muqīmaṣ-ṣalāti wa min żurriyyatī, rabbanā wa taqabbal du‘ā’. Rabbanaghfir lī wa liwālidayya wa lil-mu’minīna yauma yaqūmul-ḥisāb',
        arti: 'Ya Rabbku, jadikanlah aku dan anak cucuku orang yang tetap mendirikan shalat. Ya Rabb kami, perkenankanlah doaku. Ya Rabb kami, ampunilah aku, kedua orang tuaku, dan orang-orang mukmin pada hari diadakan perhitungan.',
        ref: 'QS. Ibrahim: 40–41',
      },
      {
        id: 'q-hasyr',
        title: 'Untuk diri & saudara seiman',
        arabic: 'رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَحِيمٌ',
        latin: 'Rabbanaghfir lanā wa li’ikhwāninal-lażīna sabaqūnā bil-īmān, wa lā taj‘al fī qulūbinā ghillal lil-lażīna āmanū, rabbanā innaka ra’ūfur raḥīm',
        arti: 'Ya Rabb kami, ampunilah kami dan saudara-saudara kami yang telah beriman lebih dahulu, dan janganlah Engkau jadikan dalam hati kami kedengkian terhadap orang-orang yang beriman. Ya Rabb kami, sungguh Engkau Maha Penyantun, Maha Penyayang.',
        ref: 'QS. Al-Hasyr: 10',
      },
      {
        id: 'q-yunus',
        title: 'Doa Nabi Yunus',
        arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
        latin: 'Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn',
        arti: 'Tiada ilah yang berhak disembah selain Engkau. Mahasuci Engkau, sesungguhnya aku termasuk orang-orang yang zalim.',
        ref: 'QS. Al-Anbiya’: 87',
        note: 'Tidaklah seorang muslim berdoa dengannya dalam suatu urusan kecuali Allah mengabulkannya (HR. At-Tirmidzi no. 3505, shahih).',
      },
    ],
  },
  {
    id: 'pagi',
    title: 'Dzikir Pagi',
    emoji: '🌅',
    desc: 'Dibaca setelah Subuh hingga matahari meninggi',
    items: [
      { id: 'p-kursi', title: 'Ayat Kursi', arabic: KURSI_AR, arti: KURSI_ARTI, ref: 'QS. Al-Baqarah: 255; HR. An-Nasa’i (Al-Kubra) & Al-Hakim (shahih)', note: 'Siapa membacanya di pagi hari, dijaga dari (gangguan) jin hingga petang.' },
      { id: 'p-qul', title: 'Al-Ikhlas, Al-Falaq & An-Nas', arabic: `${IKHLAS}\n${FALAQ}\n${NAS}`, arti: QUL_ARTI, ref: 'HR. Abu Dawud no. 5082, At-Tirmidzi no. 3575 (hasan shahih)', count: 3, note: 'Dibaca tiga kali di pagi dan petang, mencukupimu dari segala sesuatu.' },
      {
        id: 'p-ashbahna',
        title: 'Ashbahnā wa ashbahal-mulku lillāh',
        arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        latin: 'Aṣbaḥnā wa aṣbaḥal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr. Rabbi as’aluka khaira mā fī hāżal-yaumi wa khaira mā ba‘dah, wa a‘ūżu bika min syarri mā fī hāżal-yaumi wa syarri mā ba‘dah. Rabbi a‘ūżu bika minal-kasali wa sū’il-kibar. Rabbi a‘ūżu bika min ‘ażābin fin-nāri wa ‘ażābin fil-qabr',
        arti: 'Kami memasuki waktu pagi dan kerajaan hanya milik Allah. Segala puji bagi Allah. Tiada ilah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu. Wahai Rabbku, aku memohon kebaikan hari ini dan sesudahnya, dan berlindung dari keburukan hari ini dan sesudahnya. Wahai Rabbku, aku berlindung dari kemalasan dan keburukan masa tua. Wahai Rabbku, aku berlindung dari azab neraka dan azab kubur.',
        ref: 'HR. Muslim no. 2723',
      },
      {
        id: 'p-bika',
        title: 'Allāhumma bika ashbahnā',
        arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
        latin: 'Allāhumma bika aṣbaḥnā, wa bika amsainā, wa bika naḥyā, wa bika namūtu, wa ilaikan-nusyūr',
        arti: 'Ya Allah, dengan-Mu kami memasuki waktu pagi dan petang, dengan-Mu kami hidup dan mati, dan kepada-Mu kebangkitan.',
        ref: 'HR. Abu Dawud no. 5068, At-Tirmidzi no. 3391 (shahih)',
      },
      { id: 'p-sayyidul', title: 'Sayyidul Istighfar', arabic: SAYYIDUL_AR, latin: SAYYIDUL_LATIN, arti: SAYYIDUL_ARTI, ref: 'HR. Bukhari no. 6306', note: 'Siapa membacanya di siang hari dengan yakin lalu wafat sebelum petang, ia termasuk penghuni surga.' },
      { id: 'p-afwa', title: 'Memohon ampunan & keselamatan', arabic: AFWA_AR, arti: AFWA_ARTI, ref: 'HR. Abu Dawud no. 5074, Ibnu Majah no. 3871 (shahih)', note: 'Rasulullah ﷺ tidak pernah meninggalkannya di pagi dan petang.' },
      { id: 'p-alim', title: 'Allāhumma ‘ālimal-ghaibi wasy-syahādah', arabic: ALIM_AR, arti: ALIM_ARTI, ref: 'HR. Abu Dawud no. 5067, At-Tirmidzi no. 3392 (shahih)', note: 'Diajarkan Nabi ﷺ kepada Abu Bakar untuk pagi, petang, dan sebelum tidur.' },
      { id: 'p-bismillah', title: 'Bismillāhil-lażī lā yaḍurru', arabic: BISMILLAH_AR, latin: 'Bismillāhil-lażī lā yaḍurru ma‘asmihī syai’un fil-arḍi wa lā fis-samā’, wa huwas-samī‘ul-‘alīm', arti: 'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar, Maha Mengetahui.', ref: 'HR. Abu Dawud no. 5088, At-Tirmidzi no. 3388 (shahih)', count: 3, note: 'Tidak akan ditimpa sesuatu yang membahayakan.' },
      { id: 'p-hayyu', title: 'Yā Ḥayyu yā Qayyūm', arabic: HAYYU_AR, latin: 'Yā Ḥayyu yā Qayyūm, biraḥmatika astaghīṡ, aṣliḥ lī sya’nī kullah, wa lā takilnī ilā nafsī ṭarfata ‘ain', arti: 'Wahai Yang Maha Hidup, wahai Yang terus-menerus mengurus makhluk, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan serahkan aku kepada diriku sendiri walau sekejap mata.', ref: 'HR. An-Nasa’i (Al-Kubra), Al-Hakim; hasan (Al-Albani, Shahih At-Targhib)' },
      { id: 'p-juwairiyah', title: 'Tasbih Juwairiyah', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', latin: 'Subḥānallāhi wa biḥamdih, ‘adada khalqih, wa riḍā nafsih, wa zinata ‘arsyih, wa midāda kalimātih', arti: 'Mahasuci Allah dan dengan memuji-Nya, sebanyak jumlah makhluk-Nya, sesuai keridhaan-Nya, seberat ‘Arsy-Nya, dan sebanyak tinta kalimat-Nya.', ref: 'HR. Muslim no. 2726', count: 3, note: 'Lebih berat timbangannya daripada dzikir sejak Subuh hingga dhuha.' },
      { id: 'p-tasbih100', title: 'Subhānallāhi wa bihamdih', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', latin: 'Subḥānallāhi wa biḥamdih', arti: 'Mahasuci Allah dan dengan memuji-Nya.', ref: 'HR. Muslim no. 2692', count: 100, note: 'Tidak ada yang datang pada hari kiamat dengan amalan lebih utama, kecuali yang membaca sepertinya atau lebih.' },
      { id: 'p-tahlil100', title: 'Tahlil 100 kali', arabic: TAHLIL_AR, latin: TAHLIL_LATIN, arti: TAHLIL_ARTI, ref: 'HR. Bukhari no. 3293, Muslim no. 2691', count: 100, note: 'Pahala seperti memerdekakan 10 budak, ditulis 100 kebaikan, dihapus 100 keburukan, dan menjadi pelindung dari setan hingga petang.' },
    ],
  },
  {
    id: 'petang',
    title: 'Dzikir Petang',
    emoji: '🌇',
    desc: 'Dibaca setelah Ashar hingga malam',
    items: [
      { id: 'm-kursi', title: 'Ayat Kursi', arabic: KURSI_AR, arti: KURSI_ARTI, ref: 'QS. Al-Baqarah: 255; HR. An-Nasa’i (Al-Kubra) & Al-Hakim (shahih)', note: 'Siapa membacanya di petang hari, dijaga hingga pagi.' },
      { id: 'm-qul', title: 'Al-Ikhlas, Al-Falaq & An-Nas', arabic: `${IKHLAS}\n${FALAQ}\n${NAS}`, arti: QUL_ARTI, ref: 'HR. Abu Dawud no. 5082, At-Tirmidzi no. 3575 (hasan shahih)', count: 3 },
      {
        id: 'm-amsaina',
        title: 'Amsainā wa amsal-mulku lillāh',
        arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        latin: 'Amsainā wa amsal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr. Rabbi as’aluka khaira mā fī hāżihil-lailati wa khaira mā ba‘dahā, wa a‘ūżu bika min syarri mā fī hāżihil-lailati wa syarri mā ba‘dahā. Rabbi a‘ūżu bika minal-kasali wa sū’il-kibar. Rabbi a‘ūżu bika min ‘ażābin fin-nāri wa ‘ażābin fil-qabr',
        arti: 'Kami memasuki waktu petang dan kerajaan hanya milik Allah. Segala puji bagi Allah… Wahai Rabbku, aku memohon kebaikan malam ini dan sesudahnya, dan berlindung dari keburukan malam ini dan sesudahnya. Wahai Rabbku, aku berlindung dari kemalasan dan keburukan masa tua, dari azab neraka dan azab kubur.',
        ref: 'HR. Muslim no. 2723',
      },
      {
        id: 'm-bika',
        title: 'Allāhumma bika amsainā',
        arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
        latin: 'Allāhumma bika amsainā, wa bika aṣbaḥnā, wa bika naḥyā, wa bika namūtu, wa ilaikal-maṣīr',
        arti: 'Ya Allah, dengan-Mu kami memasuki waktu petang dan pagi, dengan-Mu kami hidup dan mati, dan kepada-Mu tempat kembali.',
        ref: 'HR. Abu Dawud no. 5068, At-Tirmidzi no. 3391 (shahih)',
      },
      { id: 'm-sayyidul', title: 'Sayyidul Istighfar', arabic: SAYYIDUL_AR, latin: SAYYIDUL_LATIN, arti: SAYYIDUL_ARTI, ref: 'HR. Bukhari no. 6306', note: 'Siapa membacanya di malam hari dengan yakin lalu wafat sebelum pagi, ia termasuk penghuni surga.' },
      { id: 'm-afwa', title: 'Memohon ampunan & keselamatan', arabic: AFWA_AR, arti: AFWA_ARTI, ref: 'HR. Abu Dawud no. 5074, Ibnu Majah no. 3871 (shahih)' },
      { id: 'm-alim', title: 'Allāhumma ‘ālimal-ghaibi wasy-syahādah', arabic: ALIM_AR, arti: ALIM_ARTI, ref: 'HR. Abu Dawud no. 5067, At-Tirmidzi no. 3392 (shahih)' },
      { id: 'm-bismillah', title: 'Bismillāhil-lażī lā yaḍurru', arabic: BISMILLAH_AR, arti: 'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar, Maha Mengetahui.', ref: 'HR. Abu Dawud no. 5088, At-Tirmidzi no. 3388 (shahih)', count: 3 },
      { id: 'm-kalimat', title: 'Berlindung dengan kalimat Allah', arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', latin: 'A‘ūżu bikalimātillāhit-tāmmāti min syarri mā khalaq', arti: 'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk yang Dia ciptakan.', ref: 'HR. Muslim no. 2709', count: 3, note: 'Dibaca di petang hari; sengatan binatang berbisa tidak akan membahayakannya malam itu.' },
      { id: 'm-hayyu', title: 'Yā Ḥayyu yā Qayyūm', arabic: HAYYU_AR, arti: 'Wahai Yang Maha Hidup, wahai Yang terus-menerus mengurus makhluk, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan serahkan aku kepada diriku sendiri walau sekejap mata.', ref: 'HR. An-Nasa’i (Al-Kubra), Al-Hakim; hasan (Al-Albani)' },
      { id: 'm-tasbih100', title: 'Subhānallāhi wa bihamdih', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', latin: 'Subḥānallāhi wa biḥamdih', arti: 'Mahasuci Allah dan dengan memuji-Nya.', ref: 'HR. Muslim no. 2692', count: 100 },
    ],
  },
  {
    id: 'harian',
    title: 'Kegiatan Sehari-hari',
    emoji: '🍽️',
    desc: 'Tidur, bangun, makan, berpakaian, keluar rumah',
    items: [
      { id: 'h-bangun', title: 'Bangun tidur', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', latin: 'Al-ḥamdu lillāhil-lażī aḥyānā ba‘da mā amātanā wa ilaihin-nusyūr', arti: 'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kebangkitan.', ref: 'HR. Bukhari no. 6312' },
      { id: 'h-tidur', title: 'Sebelum tidur', arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', latin: 'Bismika Allāhumma amūtu wa aḥyā', arti: 'Dengan nama-Mu ya Allah, aku mati dan aku hidup.', ref: 'HR. Bukhari no. 6312' },
      { id: 'h-tidur-tasbih', title: 'Tasbih sebelum tidur', arabic: 'سُبْحَانَ اللَّهِ (٣٣) • الْحَمْدُ لِلَّهِ (٣٣) • اللَّهُ أَكْبَرُ (٣٤)', latin: 'Subḥānallāh 33×, al-ḥamdu lillāh 33×, Allāhu akbar 34×', arti: 'Mahasuci Allah, segala puji bagi Allah, Allah Mahabesar.', ref: 'HR. Bukhari no. 3113, Muslim no. 2727', note: 'Diajarkan Nabi ﷺ kepada Ali dan Fathimah; lebih baik bagi mereka daripada seorang pembantu.' },
      { id: 'h-tidur-kursi', title: 'Ayat Kursi sebelum tidur', arabic: KURSI_AR, arti: KURSI_ARTI, ref: 'HR. Bukhari no. 2311', note: 'Senantiasa ada penjaga dari Allah dan setan tidak mendekatinya hingga pagi.' },
      { id: 'h-wc-masuk', title: 'Masuk kamar mandi/WC', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', latin: 'Allāhumma innī a‘ūżu bika minal-khubuṡi wal-khabā’iṡ', arti: 'Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.', ref: 'HR. Bukhari no. 142, Muslim no. 375' },
      { id: 'h-wc-keluar', title: 'Keluar kamar mandi/WC', arabic: 'غُفْرَانَكَ', latin: 'Ghufrānak', arti: 'Aku memohon ampunan-Mu.', ref: 'HR. Abu Dawud no. 30, At-Tirmidzi no. 7 (shahih)' },
      { id: 'h-keluar', title: 'Keluar rumah', arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', latin: 'Bismillāh, tawakkaltu ‘alallāh, wa lā ḥaula wa lā quwwata illā billāh', arti: 'Dengan nama Allah, aku bertawakal kepada Allah, tiada daya dan kekuatan kecuali dengan pertolongan Allah.', ref: 'HR. Abu Dawud no. 5095, At-Tirmidzi no. 3426 (shahih)', note: 'Dikatakan kepadanya: engkau telah diberi petunjuk, dicukupi, dan dijaga.' },
      { id: 'h-masuk-rumah', title: 'Masuk rumah', arti: 'Sebutlah nama Allah (bismillah) ketika masuk rumah dan ketika makan; setan berkata: “Tidak ada tempat bermalam dan makan malam bagi kalian.” Lalu ucapkan salam kepada penghuni rumah (QS. An-Nur: 61).', ref: 'HR. Muslim no. 2018' },
      { id: 'h-makan', title: 'Sebelum makan', arabic: 'بِسْمِ اللَّهِ', latin: 'Bismillāh', arti: 'Dengan nama Allah. Bila lupa di awal, ucapkan: “Bismillāhi awwalahū wa ākhirah” (dengan nama Allah di awal dan akhirnya).', ref: 'HR. Bukhari no. 5376; Abu Dawud no. 3767, At-Tirmidzi no. 1858 (shahih)' },
      { id: 'h-selesai-makan', title: 'Setelah makan', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', latin: 'Al-ḥamdu lillāhil-lażī aṭ‘amanī hāżā wa razaqanīhi min ghairi ḥaulin minnī wa lā quwwah', arti: 'Segala puji bagi Allah yang memberiku makanan ini dan merezekikannya kepadaku tanpa daya dan kekuatan dariku.', ref: 'HR. Abu Dawud no. 4023, At-Tirmidzi no. 3458 (hasan)', note: 'Diampuni dosanya yang telah lalu.' },
      { id: 'h-pakaian', title: 'Memakai pakaian', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا الثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', latin: 'Al-ḥamdu lillāhil-lażī kasānī hāżaṡ-ṡauba wa razaqanīhi min ghairi ḥaulin minnī wa lā quwwah', arti: 'Segala puji bagi Allah yang memberiku pakaian ini dan merezekikannya kepadaku tanpa daya dan kekuatan dariku.', ref: 'HR. Abu Dawud no. 4023 (hasan)' },
      { id: 'h-bersin', title: 'Bersin & menjawabnya', arabic: 'الْحَمْدُ لِلَّهِ • يَرْحَمُكَ اللَّهُ • يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ', latin: 'Al-ḥamdu lillāh — Yarḥamukallāh — Yahdīkumullāhu wa yuṣliḥu bālakum', arti: 'Yang bersin: “Segala puji bagi Allah.” Yang mendengar: “Semoga Allah merahmatimu.” Yang bersin menjawab: “Semoga Allah memberi kalian petunjuk dan memperbaiki keadaan kalian.”', ref: 'HR. Bukhari no. 6224' },
    ],
  },
  {
    id: 'haji-umrah',
    title: 'Ketika Haji & Umrah',
    emoji: '🕋',
    desc: 'Talbiyah, thawaf, sa’i, Arafah, jumrah',
    items: [
      { id: 'u-talbiyah', title: 'Talbiyah', arabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ', latin: 'Labbaikallāhumma labbaik, labbaika lā syarīka laka labbaik, innal-ḥamda wan-ni‘mata laka wal-mulk, lā syarīka lak', arti: 'Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Aku penuhi panggilan-Mu, tiada sekutu bagi-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan milik-Mu, tiada sekutu bagi-Mu.', ref: 'HR. Bukhari no. 1549, Muslim no. 1184', note: 'Dibaca sejak ihram hingga memulai thawaf (umrah) atau melontar Jumrah Aqabah (haji).' },
      { id: 'u-takbir-rukun', title: 'Saat melewati Hajar Aswad', arabic: 'اللَّهُ أَكْبَرُ', latin: 'Allāhu akbar', arti: 'Allah Mahabesar — sambil berisyarat ke Hajar Aswad setiap kali melewatinya.', ref: 'HR. Bukhari no. 1613' },
      { id: 'u-yamani', title: 'Antara Rukun Yamani & Hajar Aswad', arabic: ATINA_AR, latin: ATINA_LATIN, arti: ATINA_ARTI, ref: 'HR. Abu Dawud no. 1892 (hasan)', note: 'Selain ini tidak ada doa khusus tiap putaran thawaf; berdzikir dan berdoalah sesuai hajat.' },
      {
        id: 'u-shafa',
        title: 'Di bukit Shafa & Marwah',
        arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ، أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ • اللَّهُ أَكْبَرُ (٣) • لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
        latin: 'Innaṣ-ṣafā wal-marwata min sya‘ā’irillāh, abda’u bimā bada’allāhu bih. Allāhu akbar ×3. Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ‘alā kulli syai’in qadīr, lā ilāha illallāhu waḥdah, anjaza wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah',
        arti: '“Sesungguhnya Shafa dan Marwah termasuk syiar Allah; aku memulai dengan apa yang Allah mulai.” (dibaca saat pertama naik Shafa). Lalu menghadap kiblat, bertakbir, dan membaca: Tiada ilah selain Allah semata… Dia menepati janji-Nya, menolong hamba-Nya, dan mengalahkan pasukan sekutu sendirian. Diulang tiga kali dengan berdoa di antaranya, demikian pula di Marwah.',
        ref: 'HR. Muslim no. 1218',
      },
      { id: 'u-arafah', title: 'Dzikir terbaik hari Arafah', arabic: TAHLIL_AR, latin: TAHLIL_LATIN, arti: TAHLIL_ARTI, ref: 'HR. At-Tirmidzi no. 3585 (hasan)', note: 'Sebaik-baik doa adalah doa hari Arafah.' },
      { id: 'u-jumrah', title: 'Melontar jumrah', arabic: 'اللَّهُ أَكْبَرُ', latin: 'Allāhu akbar', arti: 'Bertakbir setiap melontar satu kerikil. Setelah Jumrah Ula dan Wustha, menghadap kiblat dan berdoa panjang.', ref: 'HR. Bukhari no. 1751' },
      { id: 'u-zamzam', title: 'Minum air Zamzam', arti: 'Tidak ada lafaz doa khusus yang shahih; minumlah dengan niat yang baik dan berdoa sesuai hajat, karena “Air Zamzam sesuai dengan niat peminumnya.”', ref: 'HR. Ibnu Majah no. 3062 (shahih/hasan)' },
    ],
  },
  {
    id: 'shalat',
    title: 'Dzikir & Doa Shalat',
    emoji: '🕌',
    desc: 'Adzan, masjid, istiftah, ruku’, sujud, qunut',
    items: [
      { id: 's-adzan', title: 'Setelah adzan', arabic: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ', latin: 'Allāhumma rabba hāżihid-da‘watit-tāmmah, waṣ-ṣalātil-qā’imah, āti Muḥammadanil-wasīlata wal-faḍīlah, wab‘aṡhu maqāmam maḥmūdanil-lażī wa‘attah', arti: 'Ya Allah, Rabb seruan yang sempurna ini dan shalat yang akan didirikan, berilah Muhammad wasilah dan keutamaan, dan bangkitkanlah beliau di tempat terpuji yang Engkau janjikan.', ref: 'HR. Bukhari no. 614', note: 'Mendapat syafaat Nabi ﷺ pada hari kiamat.' },
      { id: 's-masuk', title: 'Masuk masjid', arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', latin: 'Allāhummaftaḥ lī abwāba raḥmatik', arti: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.', ref: 'HR. Muslim no. 713' },
      { id: 's-keluar', title: 'Keluar masjid', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', latin: 'Allāhumma innī as’aluka min faḍlik', arti: 'Ya Allah, aku memohon karunia-Mu.', ref: 'HR. Muslim no. 713' },
      { id: 's-istiftah', title: 'Doa istiftah', arabic: 'اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْ خَطَايَايَ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ', latin: 'Allāhumma bā‘id bainī wa baina khaṭāyāya kamā bā‘atta bainal-masyriqi wal-maghrib. Allāhumma naqqinī minal-khaṭāyā kamā yunaqqaṡ-ṡaubul-abyaḍu minad-danas. Allāhummaghsil khaṭāyāya bil-mā’i waṡ-ṡalji wal-barad', arti: 'Ya Allah, jauhkanlah antara aku dan kesalahan-kesalahanku sebagaimana Engkau menjauhkan timur dan barat. Ya Allah, bersihkanlah aku dari kesalahan sebagaimana kain putih dibersihkan dari kotoran. Ya Allah, cucilah kesalahanku dengan air, salju, dan embun.', ref: 'HR. Bukhari no. 744, Muslim no. 598' },
      { id: 's-ruku', title: 'Ruku’', arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', latin: 'Subḥāna rabbiyal-‘aẓīm', arti: 'Mahasuci Rabbku Yang Maha Agung. Boleh juga: “Subḥānakallāhumma rabbanā wa biḥamdika, Allāhummaghfir lī.”', ref: 'HR. Muslim no. 772; Bukhari no. 794, Muslim no. 484' },
      { id: 's-itidal', title: 'I’tidal', arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ • رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ', latin: 'Sami‘allāhu liman ḥamidah. Rabbanā wa lakal-ḥamdu ḥamdan kaṡīran ṭayyiban mubārakan fīh', arti: 'Allah mendengar orang yang memuji-Nya. Ya Rabb kami, bagi-Mu segala puji, pujian yang banyak, baik, dan penuh berkah.', ref: 'HR. Bukhari no. 799' },
      { id: 's-sujud', title: 'Sujud', arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', latin: 'Subḥāna rabbiyal-a‘lā', arti: 'Mahasuci Rabbku Yang Mahatinggi. Perbanyak doa ketika sujud, karena itulah saat terdekat seorang hamba dengan Rabbnya (HR. Muslim no. 482).', ref: 'HR. Muslim no. 772' },
      { id: 's-duduk', title: 'Duduk di antara dua sujud', arabic: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي', latin: 'Rabbighfir lī, rabbighfir lī', arti: 'Wahai Rabbku, ampunilah aku. Wahai Rabbku, ampunilah aku.', ref: 'HR. Abu Dawud no. 874, An-Nasa’i no. 1145, Ibnu Majah no. 897 (shahih)' },
      { id: 's-salam', title: 'Sebelum salam', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ', latin: 'Allāhumma innī a‘ūżu bika min ‘ażābi jahannam, wa min ‘ażābil-qabr, wa min fitnatil-maḥyā wal-mamāt, wa min syarri fitnatil-masīḥid-dajjāl', arti: 'Ya Allah, aku berlindung kepada-Mu dari azab Jahannam, azab kubur, fitnah kehidupan dan kematian, serta keburukan fitnah Al-Masih Ad-Dajjal.', ref: 'HR. Muslim no. 588' },
      { id: 's-qunut', title: 'Qunut witir', arabic: 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ', latin: 'Allāhummahdinī fīman hadait, wa ‘āfinī fīman ‘āfait, wa tawallanī fīman tawallait, wa bārik lī fīmā a‘ṭait, wa qinī syarra mā qaḍait, fa innaka taqḍī wa lā yuqḍā ‘alaik, wa innahū lā yażillu man wālait, tabārakta rabbanā wa ta‘ālait', arti: 'Ya Allah, berilah aku petunjuk bersama orang yang Engkau beri petunjuk, keselamatan bersama orang yang Engkau beri keselamatan, uruslah aku bersama orang yang Engkau urus, berkahilah apa yang Engkau berikan, dan lindungilah aku dari keburukan takdir-Mu. Engkau yang menetapkan dan tidak ada yang menetapkan atas-Mu. Tidak akan hina orang yang Engkau bela. Mahaberkah Engkau, wahai Rabb kami, dan Mahatinggi.', ref: 'HR. Abu Dawud no. 1425, At-Tirmidzi no. 464 (shahih)' },
    ],
  },
  {
    id: 'ruqyah',
    title: 'Bacaan Ruqyah',
    emoji: '📗',
    desc: 'Ruqyah syar’iyyah dari Al-Qur’an & sunnah',
    items: [
      { id: 'r-fatihah', title: 'Surah Al-Fatihah', arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', arti: 'Seorang sahabat meruqyah kepala suku yang tersengat dengan membaca Al-Fatihah lalu ia sembuh; Nabi ﷺ bertanya, “Dari mana engkau tahu bahwa ia adalah ruqyah?”', ref: 'HR. Bukhari no. 5749, Muslim no. 2201' },
      { id: 'r-kursi', title: 'Ayat Kursi', arabic: KURSI_AR, arti: KURSI_ARTI, ref: 'HR. Bukhari no. 2311' },
      { id: 'r-qul', title: 'Al-Mu’awwidzat (Al-Ikhlas, Al-Falaq, An-Nas)', arabic: `${IKHLAS}\n${FALAQ}\n${NAS}`, arti: 'Nabi ﷺ meniupkan ke kedua telapak tangan setelah membaca ketiganya lalu mengusap tubuh yang terjangkau; Aisyah meruqyah beliau dengannya saat sakit.', ref: 'HR. Bukhari no. 5017, 5735', count: 3 },
      { id: 'r-annas', title: 'Rabban-nās adzhibil-ba’s', arabic: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا', latin: 'Allāhumma rabban-nās, ażhibil-ba’s, isyfi antasy-syāfī, lā syifā’a illā syifā’uk, syifā’an lā yughādiru saqamā', arti: 'Ya Allah, Rabb manusia, hilangkanlah penyakit, sembuhkanlah, Engkaulah Yang Maha Menyembuhkan. Tiada kesembuhan kecuali kesembuhan dari-Mu, kesembuhan yang tidak menyisakan penyakit.', ref: 'HR. Bukhari no. 5743, Muslim no. 2191' },
      { id: 'r-jibril', title: 'Ruqyah Jibril', arabic: 'بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ', latin: 'Bismillāhi arqīk, min kulli syai’in yu’żīk, min syarri kulli nafsin au ‘aini ḥāsid, Allāhu yasyfīk, bismillāhi arqīk', arti: 'Dengan nama Allah aku meruqyahmu, dari segala yang menyakitimu, dari keburukan setiap jiwa atau mata orang yang dengki. Semoga Allah menyembuhkanmu. Dengan nama Allah aku meruqyahmu.', ref: 'HR. Muslim no. 2186' },
      { id: 'r-sakit', title: 'Meletakkan tangan di tempat yang sakit', arabic: 'بِسْمِ اللَّهِ (٣) • أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (٧)', latin: 'Bismillāh ×3 — A‘ūżu billāhi wa qudratihī min syarri mā ajidu wa uḥāżir ×7', arti: 'Dengan nama Allah (3×). Aku berlindung kepada Allah dan kekuasaan-Nya dari keburukan yang aku rasakan dan aku khawatirkan (7×).', ref: 'HR. Muslim no. 2202' },
      { id: 'r-jenguk', title: 'Menjenguk orang sakit', arabic: 'لَا بَأْسَ، طَهُورٌ إِنْ شَاءَ اللَّهُ • أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ', latin: 'Lā ba’s, ṭahūrun in syā’allāh — As’alullāhal-‘aẓīm, rabbal-‘arsyil-‘aẓīm, an yasyfiyak (7×)', arti: '“Tidak mengapa, (sakit ini) pembersih dosa insya Allah.” “Aku memohon kepada Allah Yang Maha Agung, Rabb ‘Arsy yang agung, agar menyembuhkanmu” (7×).', ref: 'HR. Bukhari no. 3616; Abu Dawud no. 3106, At-Tirmidzi no. 2083 (shahih)' },
    ],
  },
  {
    id: 'sebab',
    title: 'Doa Karena Sebab',
    emoji: '🤲',
    desc: 'Istikharah, gelisah, hutang, marah, kesulitan',
    items: [
      {
        id: 'b-istikharah',
        title: 'Shalat istikharah',
        arabic: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ',
        arti: 'Ya Allah, aku memohon pilihan kepada-Mu dengan ilmu-Mu, memohon ketetapan dengan kuasa-Mu, dan memohon karunia-Mu yang agung. Engkau Mahakuasa sedang aku tidak, Engkau Maha Mengetahui sedang aku tidak, dan Engkau Maha Mengetahui yang gaib. Ya Allah, jika Engkau mengetahui urusan ini (sebutkan) baik bagiku dalam agama, kehidupan, dan akibat urusanku, takdirkanlah, mudahkanlah, lalu berkahilah. Jika Engkau mengetahui urusan ini buruk bagiku…, jauhkanlah ia dariku dan jauhkan aku darinya, takdirkanlah kebaikan di mana pun berada, lalu jadikan aku ridha dengannya.',
        ref: 'HR. Bukhari no. 1162',
        note: 'Dibaca setelah shalat dua rakaat selain shalat fardhu.',
      },
      { id: 'b-hamm', title: 'Gelisah & sedih', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ', latin: 'Allāhumma innī a‘ūżu bika minal-hammi wal-ḥazan, wal-‘ajzi wal-kasal, wal-bukhli wal-jubn, wa ḍala‘id-daini wa ghalabatir-rijāl', arti: 'Ya Allah, aku berlindung kepada-Mu dari gelisah dan sedih, lemah dan malas, kikir dan pengecut, lilitan hutang, dan dikuasai orang lain.', ref: 'HR. Bukhari no. 6369' },
      {
        id: 'b-huzn',
        title: 'Kesedihan mendalam',
        arabic: 'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجِلَاءَ حُزْنِي، وَذَهَابَ هَمِّي',
        arti: 'Ya Allah, aku hamba-Mu, anak hamba laki-laki dan perempuan-Mu. Ubun-ubunku di tangan-Mu, hukum-Mu berlaku atasku, ketetapan-Mu adil bagiku. Aku memohon dengan setiap nama milik-Mu… agar Engkau jadikan Al-Qur’an penyejuk hatiku, cahaya dadaku, pelipur kesedihanku, dan penghilang kegelisahanku.',
        ref: 'HR. Ahmad no. 3712 (shahih, Al-Albani)',
        note: 'Allah menghilangkan kesedihannya dan menggantinya dengan kegembiraan.',
      },
      { id: 'b-hutang', title: 'Terlilit hutang', arabic: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ', latin: 'Allāhummakfinī biḥalālika ‘an ḥarāmik, wa aghninī bifaḍlika ‘amman siwāk', arti: 'Ya Allah, cukupkanlah aku dengan yang halal dari yang haram, dan kayakanlah aku dengan karunia-Mu dari selain-Mu.', ref: 'HR. At-Tirmidzi no. 3563 (hasan)' },
      { id: 'b-marah', title: 'Ketika marah', arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', latin: 'A‘ūżu billāhi minasy-syaiṭānir-rajīm', arti: 'Aku berlindung kepada Allah dari setan yang terkutuk.', ref: 'HR. Bukhari no. 3282, Muslim no. 2610' },
      { id: 'b-takut', title: 'Takut kepada suatu kaum', arabic: 'اللَّهُمَّ إِنَّا نَجْعَلُكَ فِي نُحُورِهِمْ، وَنَعُوذُ بِكَ مِنْ شُرُورِهِمْ', latin: 'Allāhumma innā naj‘aluka fī nuḥūrihim, wa na‘ūżu bika min syurūrihim', arti: 'Ya Allah, kami menjadikan-Mu di hadapan mereka dan berlindung kepada-Mu dari kejahatan mereka.', ref: 'HR. Abu Dawud no. 1537 (shahih)' },
      { id: 'b-sulit', title: 'Urusan yang sulit', arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا', latin: 'Allāhumma lā sahla illā mā ja‘altahū sahlā, wa anta taj‘alul-ḥazna iżā syi’ta sahlā', arti: 'Ya Allah, tidak ada yang mudah kecuali yang Engkau jadikan mudah, dan Engkau menjadikan yang sulit mudah jika Engkau kehendaki.', ref: 'HR. Ibnu Hibban (Mawarid no. 2427), Ibnu As-Sunni no. 351 (shahih)' },
      { id: 'b-nikmat', title: 'Melihat yang menyenangkan / tidak', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ • الْحَمْدُ لِلَّهِ عَلَى كُلِّ حَالٍ', latin: 'Al-ḥamdu lillāhil-lażī bini‘matihī tatimmuṣ-ṣāliḥāt — Al-ḥamdu lillāhi ‘alā kulli ḥāl', arti: 'Segala puji bagi Allah yang dengan nikmat-Nya sempurnalah segala kebaikan (saat melihat yang disukai). Segala puji bagi Allah dalam setiap keadaan (saat melihat yang tidak disukai).', ref: 'HR. Ibnu Majah no. 3803 (hasan)' },
      { id: 'b-dosa', title: 'Setelah berbuat dosa', arti: 'Tidaklah seseorang berbuat dosa lalu bersuci dengan baik, shalat dua rakaat, kemudian memohon ampun kepada Allah, kecuali Allah mengampuninya (lalu Nabi ﷺ membaca QS. Ali ‘Imran: 135).', ref: 'HR. Abu Dawud no. 1521, At-Tirmidzi no. 406 (shahih)' },
    ],
  },
  {
    id: 'setiap-saat',
    title: 'Dzikir Setiap Saat',
    emoji: '⏰',
    desc: 'Dzikir ringan yang bisa dibaca kapan saja',
    items: [
      { id: 'a-khafifah', title: 'Dua kalimat ringan di lisan', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', latin: 'Subḥānallāhi wa biḥamdih, subḥānallāhil-‘aẓīm', arti: 'Mahasuci Allah dan dengan memuji-Nya, Mahasuci Allah Yang Maha Agung.', ref: 'HR. Bukhari no. 6406, Muslim no. 2694', note: 'Ringan di lisan, berat di timbangan, dicintai Ar-Rahman.' },
      { id: 'a-hauqalah', title: 'Hauqalah', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', latin: 'Lā ḥaula wa lā quwwata illā billāh', arti: 'Tiada daya dan kekuatan kecuali dengan pertolongan Allah.', ref: 'HR. Bukhari no. 4205, Muslim no. 2704', note: 'Salah satu perbendaharaan surga.' },
      { id: 'a-arbaah', title: 'Empat kalimat paling dicintai Allah', arabic: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ', latin: 'Subḥānallāh, wal-ḥamdu lillāh, wa lā ilāha illallāh, wallāhu akbar', arti: 'Mahasuci Allah, segala puji bagi Allah, tiada ilah selain Allah, Allah Mahabesar.', ref: 'HR. Muslim no. 2137' },
      { id: 'a-istighfar', title: 'Istighfar', arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', latin: 'Astaghfirullāha wa atūbu ilaih', arti: 'Aku memohon ampun kepada Allah dan bertaubat kepada-Nya.', ref: 'HR. Bukhari no. 6307; Muslim no. 2702', count: 100, note: 'Rasulullah ﷺ beristighfar lebih dari 70 kali, bahkan 100 kali sehari.' },
      { id: 'a-shalawat', title: 'Shalawat Ibrahimiyah', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', arti: 'Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim; sungguh Engkau Maha Terpuji lagi Maha Mulia. Ya Allah, berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim; sungguh Engkau Maha Terpuji lagi Maha Mulia.', ref: 'HR. Bukhari no. 3370', note: 'Siapa bershalawat sekali, Allah bershalawat kepadanya sepuluh kali (HR. Muslim no. 408).' },
    ],
  },
  {
    id: 'setelah-shalat',
    title: 'Dzikir Setelah Shalat',
    emoji: '📿',
    desc: 'Dibaca setelah salam shalat fardhu',
    items: [
      { id: 'f-istighfar', title: 'Istighfar & As-Salam', arabic: 'أَسْتَغْفِرُ اللَّهَ (٣) • اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', latin: 'Astaghfirullāh ×3 — Allāhumma antas-salām wa minkas-salām, tabārakta yā żal-jalāli wal-ikrām', arti: 'Aku memohon ampun kepada Allah (3×). Ya Allah, Engkaulah As-Salam dan dari-Mu keselamatan. Mahaberkah Engkau, wahai Pemilik keagungan dan kemuliaan.', ref: 'HR. Muslim no. 591' },
      { id: 'f-tahlil', title: 'Tahlil', arabic: `${TAHLIL_AR}، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ`, arti: `${TAHLIL_ARTI} Ya Allah, tidak ada yang dapat menghalangi apa yang Engkau berikan dan tidak ada yang dapat memberi apa yang Engkau halangi. Tidak bermanfaat kekayaan bagi pemiliknya di hadapan-Mu.`, ref: 'HR. Bukhari no. 844, Muslim no. 593' },
      { id: 'f-tasbih', title: 'Tasbih, tahmid, takbir', arabic: 'سُبْحَانَ اللَّهِ (٣٣) • الْحَمْدُ لِلَّهِ (٣٣) • اللَّهُ أَكْبَرُ (٣٣)', latin: 'Subḥānallāh 33×, al-ḥamdu lillāh 33×, Allāhu akbar 33×, lalu disempurnakan menjadi 100 dengan tahlil', arti: 'Mahasuci Allah, segala puji bagi Allah, Allah Mahabesar; lalu: Lā ilāha illallāhu waḥdahū lā syarīka lah…', ref: 'HR. Muslim no. 597', count: 33, note: 'Diampuni kesalahannya walau sebanyak buih di lautan.' },
      { id: 'f-kursi', title: 'Ayat Kursi', arabic: KURSI_AR, arti: KURSI_ARTI, ref: 'HR. An-Nasa’i (Al-Kubra) no. 9928 (shahih)', note: 'Tidak ada yang menghalanginya masuk surga kecuali kematian.' },
      { id: 'f-qul', title: 'Al-Mu’awwidzat', arabic: `${IKHLAS}\n${FALAQ}\n${NAS}`, arti: 'Membaca Al-Ikhlas, Al-Falaq, dan An-Nas setiap selesai shalat.', ref: 'HR. Abu Dawud no. 1523, At-Tirmidzi no. 2903 (shahih)' },
      { id: 'f-muadz', title: 'Pesan Nabi ﷺ kepada Mu’adz', arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', latin: 'Allāhumma a‘innī ‘alā żikrika wa syukrika wa ḥusni ‘ibādatik', arti: 'Ya Allah, tolonglah aku untuk berdzikir kepada-Mu, bersyukur kepada-Mu, dan beribadah dengan baik kepada-Mu.', ref: 'HR. Abu Dawud no. 1522 (shahih)' },
    ],
  },
  {
    id: 'dianjurkan',
    title: 'Dzikir yang Dianjurkan',
    emoji: '✨',
    desc: 'Dzikir dengan keutamaan besar',
    items: [
      { id: 'd-tahlil100', title: 'Tahlil 100 kali sehari', arabic: TAHLIL_AR, latin: TAHLIL_LATIN, arti: TAHLIL_ARTI, ref: 'HR. Bukhari no. 3293, Muslim no. 2691', count: 100, note: 'Setara memerdekakan 10 budak, 100 kebaikan, dihapus 100 keburukan, dan dilindungi dari setan sepanjang hari.' },
      { id: 'd-tasbih100', title: 'Subhānallāhi wa bihamdih 100 kali', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', latin: 'Subḥānallāhi wa biḥamdih', arti: 'Mahasuci Allah dan dengan memuji-Nya.', ref: 'HR. Bukhari no. 6405, Muslim no. 2691', count: 100, note: 'Dihapus kesalahannya walaupun seperti buih di lautan.' },
      { id: 'd-alf', title: 'Tasbih 100 kali = 1.000 kebaikan', arabic: 'سُبْحَانَ اللَّهِ', latin: 'Subḥānallāh', arti: 'Mahasuci Allah.', ref: 'HR. Muslim no. 2698', count: 100, note: 'Ditulis seribu kebaikan atau dihapus seribu kesalahan.' },
      { id: 'd-nakhlah', title: 'Pohon kurma di surga', arabic: 'سُبْحَانَ اللَّهِ الْعَظِيمِ وَبِحَمْدِهِ', latin: 'Subḥānallāhil-‘aẓīmi wa biḥamdih', arti: 'Mahasuci Allah Yang Maha Agung dan dengan memuji-Nya.', ref: 'HR. At-Tirmidzi no. 3464 (shahih)', note: 'Ditanamkan untuknya satu pohon kurma di surga.' },
      { id: 'd-baqiyat', title: 'Al-Baqiyatush-Shalihat', arabic: 'وَالْبَاقِيَاتُ الصَّالِحَاتُ خَيْرٌ عِنْدَ رَبِّكَ ثَوَابًا وَخَيْرٌ أَمَلًا', arti: '“Amalan-amalan kekal yang shalih lebih baik pahalanya di sisi Rabbmu dan lebih baik untuk menjadi harapan.” Para ulama tafsir menjelaskan di antaranya adalah: Subḥānallāh, al-ḥamdu lillāh, lā ilāha illallāh, Allāhu akbar.', ref: 'QS. Al-Kahf: 46' },
    ],
  },
  {
    id: 'ied',
    title: 'Idul Fitri & Idul Adha',
    emoji: '🐪',
    desc: 'Takbir, ucapan selamat, menyembelih kurban',
    items: [
      { id: 'i-takbir', title: 'Takbir hari raya', arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ', latin: 'Allāhu akbar Allāhu akbar, lā ilāha illallāh, wallāhu akbar, Allāhu akbar wa lillāhil-ḥamd', arti: 'Allah Mahabesar, Allah Mahabesar, tiada ilah selain Allah, Allah Mahabesar, Allah Mahabesar, dan bagi Allah segala puji.', ref: 'Atsar Ibnu Mas’ud, diriwayatkan Ibnu Abi Syaibah (sanad shahih)', note: 'Idul Fitri: sejak malam hari raya hingga shalat ‘Id (QS. Al-Baqarah: 185). Idul Adha: sejak Subuh hari Arafah hingga akhir hari tasyriq (atsar Ali & Umar).' },
      { id: 'i-tahniah', title: 'Ucapan selamat hari raya', arabic: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكَ', latin: 'Taqabbalallāhu minnā wa minka', arti: 'Semoga Allah menerima (amal) dari kami dan darimu.', ref: 'Atsar para sahabat (Jubair bin Nufair); sanadnya hasan menurut Ibnu Hajar dalam Fath Al-Bari' },
      { id: 'i-qurban', title: 'Menyembelih kurban', arabic: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ', latin: 'Bismillāhi wallāhu akbar', arti: 'Dengan nama Allah, dan Allah Mahabesar. Boleh ditambah: “Allāhumma taqabbal minnī” (Ya Allah, terimalah dariku), sebagaimana Nabi ﷺ berdoa “Allāhumma taqabbal min Muḥammadin wa āli Muḥammad”.', ref: 'HR. Bukhari no. 5565, Muslim no. 1966; Muslim no. 1967' },
      { id: 'i-tasyriq', title: 'Hari-hari tasyriq', arti: 'Hari-hari tasyriq (11–13 Dzulhijjah) adalah hari makan, minum, dan berdzikir kepada Allah; perbanyak takbir.', ref: 'HR. Muslim no. 1141; QS. Al-Baqarah: 203' },
      { id: 'i-kurma', title: 'Sunnah sebelum shalat Idul Fitri', arti: 'Rasulullah ﷺ tidak berangkat shalat Idul Fitri sebelum makan beberapa butir kurma dalam jumlah ganjil.', ref: 'HR. Bukhari no. 953' },
    ],
  },
  {
    id: 'akhlak',
    title: 'Kebaikan Agama & Akhlak',
    emoji: '🌙',
    desc: 'Keteguhan iman, hidayah, dan akhlak mulia',
    items: [
      { id: 'k-muqallib', title: 'Keteguhan hati', arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', latin: 'Yā muqallibal-qulūb, ṡabbit qalbī ‘alā dīnik', arti: 'Wahai Yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.', ref: 'HR. At-Tirmidzi no. 2140 (shahih)', note: 'Doa yang paling sering dibaca Rasulullah ﷺ menurut Ummu Salamah.' },
      { id: 'k-huda', title: 'Hidayah, takwa, kesucian & kecukupan', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى', latin: 'Allāhumma innī as’alukal-hudā wat-tuqā wal-‘afāfa wal-ghinā', arti: 'Ya Allah, aku memohon kepada-Mu petunjuk, ketakwaan, kesucian diri, dan kecukupan.', ref: 'HR. Muslim no. 2721' },
      { id: 'k-akhlak', title: 'Akhlak terbaik', arabic: 'اللَّهُمَّ اهْدِنِي لِأَحْسَنِ الْأَخْلَاقِ لَا يَهْدِي لِأَحْسَنِهَا إِلَّا أَنْتَ، وَاصْرِفْ عَنِّي سَيِّئَهَا لَا يَصْرِفُ عَنِّي سَيِّئَهَا إِلَّا أَنْتَ', latin: 'Allāhummahdinī li’aḥsanil-akhlāq, lā yahdī li’aḥsanihā illā ant, waṣrif ‘annī sayyi’ahā, lā yaṣrifu ‘annī sayyi’ahā illā ant', arti: 'Ya Allah, tunjukilah aku kepada akhlak terbaik, tidak ada yang dapat menunjukkannya selain Engkau. Jauhkanlah dariku akhlak yang buruk, tidak ada yang dapat menjauhkannya selain Engkau.', ref: 'HR. Muslim no. 771' },
      { id: 'k-ashlih', title: 'Perbaikan agama, dunia & akhirat', arabic: 'اللَّهُمَّ أَصْلِحْ لِي دِينِيَ الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ', arti: 'Ya Allah, perbaikilah agamaku yang menjadi penjaga urusanku, duniaku tempat kehidupanku, dan akhiratku tempat kembaliku. Jadikanlah hidup ini tambahan bagiku dalam setiap kebaikan, dan kematian sebagai istirahat dari segala keburukan.', ref: 'HR. Muslim no. 2720' },
      { id: 'k-nikmat', title: 'Berlindung dari hilangnya nikmat', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ', latin: 'Allāhumma innī a‘ūżu bika min zawāli ni‘matik, wa taḥawwuli ‘āfiyatik, wa fujā’ati niqmatik, wa jamī‘i sakhaṭik', arti: 'Ya Allah, aku berlindung kepada-Mu dari hilangnya nikmat-Mu, berubahnya keselamatan dari-Mu, datangnya siksa-Mu secara tiba-tiba, dan seluruh kemurkaan-Mu.', ref: 'HR. Muslim no. 2739' },
      { id: 'k-munkarat', title: 'Berlindung dari akhlak tercela', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ مُنْكَرَاتِ الْأَخْلَاقِ وَالْأَعْمَالِ وَالْأَهْوَاءِ', latin: 'Allāhumma innī a‘ūżu bika min munkarātil-akhlāqi wal-a‘māli wal-ahwā’', arti: 'Ya Allah, aku berlindung kepada-Mu dari akhlak, amalan, dan hawa nafsu yang mungkar.', ref: 'HR. At-Tirmidzi no. 3591 (shahih)' },
    ],
  },
  {
    id: 'keluarga',
    title: 'Kebaikan Dalam Keluarga',
    emoji: '🏡',
    desc: 'Pasangan, anak, dan orang tua',
    items: [
      { id: 'kl-furqan', title: 'Penyejuk mata dari pasangan & anak', arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا', latin: 'Rabbanā hab lanā min azwājinā wa żurriyyātinā qurrata a‘yun, waj‘alnā lil-muttaqīna imāmā', arti: 'Ya Rabb kami, anugerahkanlah kepada kami pasangan dan keturunan sebagai penyejuk mata, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.', ref: 'QS. Al-Furqan: 74' },
      { id: 'kl-walidain', title: 'Untuk kedua orang tua', arabic: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', latin: 'Rabbirḥamhumā kamā rabbayānī ṣaghīrā', arti: 'Wahai Rabbku, sayangilah keduanya sebagaimana mereka mendidikku di waktu kecil.', ref: 'QS. Al-Isra’: 24' },
      { id: 'kl-ahqaf', title: 'Syukur & kebaikan keturunan', arabic: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَصْلِحْ لِي فِي ذُرِّيَّتِي ۖ إِنِّي تُبْتُ إِلَيْكَ وَإِنِّي مِنَ الْمُسْلِمِينَ', arti: 'Ya Rabbku, berilah aku petunjuk agar dapat mensyukuri nikmat-Mu yang Engkau berikan kepadaku dan kepada kedua orang tuaku, dapat beramal shalih yang Engkau ridhai, dan berilah kebaikan kepadaku pada anak cucuku. Sungguh aku bertaubat kepada-Mu dan termasuk orang muslim.', ref: 'QS. Al-Ahqaf: 15' },
      { id: 'kl-shalih', title: 'Memohon anak yang shalih', arabic: 'رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ', latin: 'Rabbi hab lī minaṣ-ṣāliḥīn', arti: 'Ya Rabbku, anugerahkanlah kepadaku (anak) yang termasuk orang-orang shalih.', ref: 'QS. Ash-Shaffat: 100' },
      { id: 'kl-anak', title: 'Perlindungan untuk anak', arabic: 'أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ', latin: 'U‘īżukumā bikalimātillāhit-tāmmah, min kulli syaiṭānin wa hāmmah, wa min kulli ‘ainin lāmmah', arti: 'Aku memohonkan perlindungan untuk kalian berdua dengan kalimat-kalimat Allah yang sempurna dari setiap setan, binatang berbisa, dan dari setiap mata yang jahat. (Untuk satu anak: u‘īżuka)', ref: 'HR. Bukhari no. 3371', note: 'Dengannya Nabi ﷺ memohonkan perlindungan untuk Hasan dan Husain.' },
    ],
  },
  {
    id: 'kematian',
    title: 'Kematian Seseorang',
    emoji: '🥀',
    desc: 'Musibah, ta’ziyah, jenazah, ziarah kubur',
    items: [
      { id: 'j-istirja', title: 'Ketika tertimpa musibah', arabic: ISTIRJA_AR, latin: ISTIRJA_LATIN, arti: ISTIRJA_ARTI, ref: 'HR. Muslim no. 918', note: 'Allah akan memberinya pahala dan menggantinya dengan yang lebih baik.' },
      { id: 'j-taziyah', title: 'Ta’ziyah (menghibur keluarga)', arabic: 'إِنَّ لِلَّهِ مَا أَخَذَ، وَلَهُ مَا أَعْطَى، وَكُلُّ شَيْءٍ عِنْدَهُ بِأَجَلٍ مُسَمًّى، فَلْتَصْبِرْ وَلْتَحْتَسِبْ', latin: 'Inna lillāhi mā akhaża, wa lahū mā a‘ṭā, wa kullu syai’in ‘indahū bi’ajalin musammā, faltaṣbir waltaḥtasib', arti: 'Sesungguhnya milik Allah apa yang Dia ambil dan milik-Nya apa yang Dia berikan. Segala sesuatu di sisi-Nya ada ajal yang ditentukan, maka bersabarlah dan harapkanlah pahala.', ref: 'HR. Bukhari no. 1284, Muslim no. 923' },
      { id: 'j-jenazah', title: 'Shalat jenazah', arabic: 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ', latin: 'Allāhummaghfir lahū warḥamhu, wa ‘āfihi wa‘fu ‘anhu, wa akrim nuzulahū, wa wassi‘ mudkhalahū, waghsilhu bil-mā’i waṡ-ṡalji wal-barad, wa naqqihī minal-khaṭāyā kamā naqqaitaṡ-ṡaubal-abyaḍa minad-danas', arti: 'Ya Allah, ampunilah dia, rahmatilah, selamatkanlah, maafkanlah, muliakanlah tempatnya, luaskanlah kuburnya, mandikanlah dengan air, salju, dan embun, dan bersihkanlah dari kesalahan sebagaimana kain putih dibersihkan dari kotoran. (Untuk jenazah perempuan: lahā, -hā)', ref: 'HR. Muslim no. 963' },
      { id: 'j-kubur', title: 'Memasukkan jenazah ke kubur', arabic: 'بِسْمِ اللَّهِ وَعَلَى سُنَّةِ رَسُولِ اللَّهِ', latin: 'Bismillāhi wa ‘alā sunnati rasūlillāh', arti: 'Dengan nama Allah dan di atas sunnah Rasulullah.', ref: 'HR. Abu Dawud no. 3213, At-Tirmidzi no. 1046 (shahih)' },
      { id: 'j-tatsbit', title: 'Setelah dimakamkan', arabic: 'اللَّهُمَّ اغْفِرْ لَهُ، اللَّهُمَّ ثَبِّتْهُ', latin: 'Allāhummaghfir lah, Allāhumma ṡabbit-h', arti: '“Mohonkanlah ampunan untuk saudara kalian dan mintakanlah keteguhan untuknya, karena sekarang ia sedang ditanya.”', ref: 'HR. Abu Dawud no. 3221 (shahih)' },
      { id: 'j-ziarah', title: 'Ziarah kubur', arabic: 'السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ، وَإِنَّا إِنْ شَاءَ اللَّهُ لَلَاحِقُونَ، أَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ', latin: 'Assalāmu ‘alaikum ahlad-diyāri minal-mu’minīna wal-muslimīn, wa innā in syā’allāhu lalāḥiqūn, as’alullāha lanā wa lakumul-‘āfiyah', arti: 'Semoga keselamatan atas kalian wahai penghuni kubur dari kaum mukminin dan muslimin. Kami insya Allah akan menyusul kalian. Aku memohon kepada Allah keselamatan bagi kami dan kalian.', ref: 'HR. Muslim no. 975' },
    ],
  },
  {
    id: 'perjalanan',
    title: 'Ketika Dalam Perjalanan',
    emoji: '🚙',
    desc: 'Safar, kendaraan, singgah, pulang',
    items: [
      { id: 't-safar', title: 'Doa safar (naik kendaraan)', arabic: 'اللَّهُ أَكْبَرُ (٣) • سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمَنْظَرِ، وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ', latin: 'Allāhu akbar ×3. Subḥānal-lażī sakhkhara lanā hāżā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn. Allāhumma innā nas’aluka fī safarinā hāżal-birra wat-taqwā, wa minal-‘amali mā tarḍā. Allāhumma hawwin ‘alainā safaranā hāżā waṭwi ‘annā bu‘dah. Allāhumma antaṣ-ṣāḥibu fis-safar, wal-khalīfatu fil-ahl. Allāhumma innī a‘ūżu bika min wa‘ṡā’is-safar, wa ka’ābatil-manẓar, wa sū’il-munqalabi fil-māli wal-ahl', arti: 'Mahasuci Allah yang menundukkan kendaraan ini untuk kami, padahal kami tidak mampu menguasainya, dan sungguh kami akan kembali kepada Rabb kami. Ya Allah, kami memohon kebaikan, takwa, dan amal yang Engkau ridhai dalam perjalanan ini. Mudahkanlah perjalanan kami dan dekatkanlah jaraknya. Engkaulah teman dalam perjalanan dan pengganti (penjaga) keluarga. Aku berlindung dari kesulitan perjalanan, pemandangan yang menyedihkan, dan kepulangan yang buruk pada harta dan keluarga.', ref: 'HR. Muslim no. 1342' },
      { id: 't-pulang', title: 'Kembali dari perjalanan', arabic: 'آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ', latin: 'Āyibūna tā’ibūna ‘ābidūna lirabbinā ḥāmidūn', arti: 'Kami kembali, bertaubat, beribadah, dan memuji Rabb kami.', ref: 'HR. Muslim no. 1342' },
      { id: 't-singgah', title: 'Singgah di suatu tempat', arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', latin: 'A‘ūżu bikalimātillāhit-tāmmāti min syarri mā khalaq', arti: 'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk-Nya.', ref: 'HR. Muslim no. 2708', note: 'Tidak ada yang membahayakannya hingga ia meninggalkan tempat itu.' },
      { id: 't-titip', title: 'Melepas orang yang bepergian', arabic: 'أَسْتَوْدِعُ اللَّهَ دِينَكَ وَأَمَانَتَكَ وَخَوَاتِيمَ عَمَلِكَ', latin: 'Astaudi‘ullāha dīnaka wa amānataka wa khawātīma ‘amalik', arti: 'Aku titipkan kepada Allah agamamu, amanahmu, dan penutup amalmu.', ref: 'HR. Abu Dawud no. 2600, At-Tirmidzi no. 3443 (shahih)' },
      { id: 't-pamit', title: 'Musafir berpamitan', arabic: 'أَسْتَوْدِعُكُمُ اللَّهَ الَّذِي لَا تَضِيعُ وَدَائِعُهُ', latin: 'Astaudi‘ukumullāhal-lażī lā taḍī‘u wadā’i‘uh', arti: 'Aku titipkan kalian kepada Allah yang tidak akan menyia-nyiakan titipan-Nya.', ref: 'HR. Ibnu Majah no. 2825, Ahmad (shahih)' },
      { id: 't-naik', title: 'Saat jalan menanjak & menurun', arti: 'Para sahabat bertakbir (Allāhu akbar) ketika jalan menanjak dan bertasbih (Subḥānallāh) ketika menurun.', ref: 'HR. Bukhari no. 2993' },
    ],
  },
  {
    id: 'ilmu',
    title: 'Ketika Menuntut Ilmu',
    emoji: '📚',
    desc: 'Doa belajar, majelis ilmu, ilmu yang bermanfaat',
    items: [
      { id: 'l-zidni', title: 'Tambahan ilmu', arabic: 'رَبِّ زِدْنِي عِلْمًا', latin: 'Rabbi zidnī ‘ilmā', arti: 'Ya Rabbku, tambahkanlah ilmu kepadaku.', ref: 'QS. Thaha: 114' },
      { id: 'l-syarh', title: 'Kelapangan dada & kemudahan', arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي ۝ يَفْقَهُوا قَوْلِي', latin: 'Rabbisyraḥ lī ṣadrī, wa yassir lī amrī, waḥlul ‘uqdatam min lisānī, yafqahū qaulī', arti: 'Ya Rabbku, lapangkanlah dadaku, mudahkanlah urusanku, dan lepaskanlah kekakuan lidahku agar mereka memahami perkataanku.', ref: 'QS. Thaha: 25–28' },
      { id: 'l-infa', title: 'Ilmu yang bermanfaat', arabic: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا', latin: 'Allāhummanfa‘nī bimā ‘allamtanī, wa ‘allimnī mā yanfa‘unī, wa zidnī ‘ilmā', arti: 'Ya Allah, berilah manfaat dari apa yang Engkau ajarkan kepadaku, ajarkanlah apa yang bermanfaat bagiku, dan tambahkanlah ilmu kepadaku.', ref: 'HR. Ibnu Majah no. 251, At-Tirmidzi no. 3599 (shahih)' },
      { id: 'l-subuh', title: 'Setelah shalat Subuh', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', latin: 'Allāhumma innī as’aluka ‘ilman nāfi‘ā, wa rizqan ṭayyibā, wa ‘amalan mutaqabbalā', arti: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.', ref: 'HR. Ibnu Majah no. 925 (shahih)' },
      { id: 'l-taudz', title: 'Berlindung dari ilmu yang tidak bermanfaat', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا', latin: 'Allāhumma innī a‘ūżu bika min ‘ilmin lā yanfa‘, wa min qalbin lā yakhsya‘, wa min nafsin lā tasyba‘, wa min da‘watin lā yustajābu lahā', arti: 'Ya Allah, aku berlindung kepada-Mu dari ilmu yang tidak bermanfaat, hati yang tidak khusyuk, jiwa yang tidak pernah puas, dan doa yang tidak dikabulkan.', ref: 'HR. Muslim no. 2722' },
      { id: 'l-majelis', title: 'Penutup majelis (kaffaratul majlis)', arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ', latin: 'Subḥānakallāhumma wa biḥamdik, asyhadu allā ilāha illā ant, astaghfiruka wa atūbu ilaik', arti: 'Mahasuci Engkau ya Allah dan dengan memuji-Mu. Aku bersaksi tiada ilah selain Engkau. Aku memohon ampun dan bertaubat kepada-Mu.', ref: 'HR. At-Tirmidzi no. 3433, Abu Dawud no. 4859 (shahih)', note: 'Diampuni (kesalahan) yang terjadi di majelis itu.' },
      { id: 'l-thariq', title: 'Keutamaan menuntut ilmu', arti: 'Siapa menempuh jalan untuk mencari ilmu, Allah mudahkan baginya jalan menuju surga.', ref: 'HR. Muslim no. 2699' },
    ],
  },
  {
    id: 'ramadhan',
    title: 'Ketika Ramadhan',
    emoji: '🌛',
    desc: 'Hilal, berbuka, lailatul qadar',
    items: [
      { id: 'n-hilal', title: 'Melihat hilal', arabic: 'اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ', latin: 'Allāhumma ahillahū ‘alainā bil-yumni wal-īmān, was-salāmati wal-islām, rabbī wa rabbukallāh', arti: 'Ya Allah, terbitkanlah hilal ini kepada kami dengan keberkahan dan keimanan, keselamatan dan Islam. Rabbku dan Rabbmu adalah Allah.', ref: 'HR. At-Tirmidzi no. 3451 (hasan)' },
      { id: 'n-buka', title: 'Berbuka puasa', arabic: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', latin: 'Żahabaẓ-ẓama’u, wabtallatil-‘urūqu, wa ṡabatal-ajru in syā’allāh', arti: 'Telah hilang rasa haus, urat-urat telah basah, dan pahala telah tetap insya Allah.', ref: 'HR. Abu Dawud no. 2357 (hasan)' },
      { id: 'n-diberi', title: 'Diberi makanan berbuka', arabic: 'أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ', latin: 'Afṭara ‘indakumuṣ-ṣā’imūn, wa akala ṭa‘āmakumul-abrār, wa ṣallat ‘alaikumul-malā’ikah', arti: 'Semoga orang-orang yang berpuasa berbuka di sisi kalian, orang-orang baik memakan makanan kalian, dan para malaikat mendoakan kalian.', ref: 'HR. Abu Dawud no. 3854 (shahih)' },
      { id: 'n-qadr', title: 'Lailatul qadar', arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', latin: 'Allāhumma innaka ‘afuwwun tuḥibbul-‘afwa fa‘fu ‘annī', arti: 'Ya Allah, sesungguhnya Engkau Maha Pemaaf, menyukai pemaafan, maka maafkanlah aku.', ref: 'HR. At-Tirmidzi no. 3513, Ibnu Majah no. 3850 (shahih)', note: 'Diajarkan Nabi ﷺ kepada Aisyah untuk dibaca di malam lailatul qadar.' },
      { id: 'n-dicela', title: 'Ketika dicela saat berpuasa', arabic: 'إِنِّي صَائِمٌ', latin: 'Innī ṣā’im', arti: 'Sesungguhnya aku sedang berpuasa.', ref: 'HR. Bukhari no. 1904, Muslim no. 1151' },
    ],
  },
  {
    id: 'musibah',
    title: 'Musibah & Kesempitan',
    emoji: '⛈️',
    desc: 'Doa ketika susah, takut, dan tertimpa ujian',
    items: [
      { id: 'x-karb', title: 'Doa ketika kesusahan', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ', latin: 'Lā ilāha illallāhul-‘aẓīmul-ḥalīm, lā ilāha illallāhu rabbul-‘arsyil-‘aẓīm, lā ilāha illallāhu rabbus-samāwāti wa rabbul-arḍi wa rabbul-‘arsyil-karīm', arti: 'Tiada ilah selain Allah Yang Maha Agung lagi Maha Penyantun. Tiada ilah selain Allah, Rabb ‘Arsy yang agung. Tiada ilah selain Allah, Rabb langit, Rabb bumi, dan Rabb ‘Arsy yang mulia.', ref: 'HR. Bukhari no. 6346, Muslim no. 2730' },
      { id: 'x-yunus', title: 'Doa Nabi Yunus', arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', latin: 'Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn', arti: 'Tiada ilah selain Engkau. Mahasuci Engkau, sesungguhnya aku termasuk orang-orang yang zalim.', ref: 'QS. Al-Anbiya’: 87; HR. At-Tirmidzi no. 3505 (shahih)' },
      { id: 'x-hasbuna', title: 'Hasbunallāh', arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', latin: 'Ḥasbunallāhu wa ni‘mal-wakīl', arti: 'Cukuplah Allah bagi kami, dan Dia sebaik-baik pelindung.', ref: 'QS. Ali ‘Imran: 173; HR. Bukhari no. 4563', note: 'Diucapkan Nabi Ibrahim ketika dilempar ke api dan Nabi Muhammad ﷺ ketika diancam musuh.' },
      { id: 'x-rahmat', title: 'Mengharap rahmat Allah', arabic: 'اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَهَ إِلَّا أَنْتَ', latin: 'Allāhumma raḥmataka arjū falā takilnī ilā nafsī ṭarfata ‘ain, wa aṣliḥ lī sya’nī kullah, lā ilāha illā ant', arti: 'Ya Allah, rahmat-Mu yang aku harapkan, maka jangan serahkan aku kepada diriku walau sekejap mata, dan perbaikilah seluruh urusanku. Tiada ilah selain Engkau.', ref: 'HR. Abu Dawud no. 5090 (hasan)' },
      { id: 'x-istirja', title: 'Istirja’', arabic: ISTIRJA_AR, latin: ISTIRJA_LATIN, arti: ISTIRJA_ARTI, ref: 'HR. Muslim no. 918' },
    ],
  },
  {
    id: 'nikah',
    title: 'Pernikahan & Walimah',
    emoji: '💍',
    desc: 'Doa untuk pengantin, suami-istri, tuan rumah',
    items: [
      { id: 'w-barakah', title: 'Doa untuk pengantin', arabic: 'بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ', latin: 'Bārakallāhu laka, wa bāraka ‘alaika, wa jama‘a bainakumā fī khair', arti: 'Semoga Allah memberkahimu, melimpahkan keberkahan atasmu, dan mengumpulkan kalian berdua dalam kebaikan.', ref: 'HR. Abu Dawud no. 2130, At-Tirmidzi no. 1091 (shahih)' },
      { id: 'w-istri', title: 'Suami ketika pertama bertemu istri', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ مَا جَبَلْتَهَا عَلَيْهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَمِنْ شَرِّ مَا جَبَلْتَهَا عَلَيْهِ', latin: 'Allāhumma innī as’aluka khairahā wa khaira mā jabaltahā ‘alaih, wa a‘ūżu bika min syarrihā wa min syarri mā jabaltahā ‘alaih', arti: 'Ya Allah, aku memohon kebaikannya dan kebaikan tabiat yang Engkau ciptakan padanya, dan aku berlindung dari keburukannya dan keburukan tabiat yang Engkau ciptakan padanya. (Sambil memegang ubun-ubunnya)', ref: 'HR. Abu Dawud no. 2160, Ibnu Majah no. 1918 (hasan)' },
      { id: 'w-jima', title: 'Sebelum berhubungan suami-istri', arabic: 'بِسْمِ اللَّهِ، اللَّهُمَّ جَنِّبْنَا الشَّيْطَانَ، وَجَنِّبِ الشَّيْطَانَ مَا رَزَقْتَنَا', latin: 'Bismillāh, Allāhumma jannibnasy-syaiṭān, wa jannibisy-syaiṭāna mā razaqtanā', arti: 'Dengan nama Allah. Ya Allah, jauhkanlah kami dari setan dan jauhkanlah setan dari (anak) yang Engkau rezekikan kepada kami.', ref: 'HR. Bukhari no. 141, Muslim no. 1434' },
      { id: 'w-tamu', title: 'Tamu mendoakan tuan rumah', arabic: 'اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ', latin: 'Allāhumma bārik lahum fīmā razaqtahum, waghfir lahum warḥamhum', arti: 'Ya Allah, berkahilah rezeki yang Engkau berikan kepada mereka, ampunilah dan rahmatilah mereka.', ref: 'HR. Muslim no. 2042' },
      { id: 'w-minum', title: 'Untuk yang memberi makan & minum', arabic: 'اللَّهُمَّ أَطْعِمْ مَنْ أَطْعَمَنِي، وَاسْقِ مَنْ سَقَانِي', latin: 'Allāhumma aṭ‘im man aṭ‘amanī, wasqi man saqānī', arti: 'Ya Allah, berilah makan orang yang memberiku makan, dan berilah minum orang yang memberiku minum.', ref: 'HR. Muslim no. 2055' },
      { id: 'w-walimah', title: 'Anjuran walimah', arti: '“Adakanlah walimah walau hanya dengan seekor kambing.”', ref: 'HR. Bukhari no. 5167' },
    ],
  },
  {
    id: 'alam',
    title: 'Terkait Fenomena Alam',
    emoji: '🌦️',
    desc: 'Hujan, angin, petir, gerhana',
    items: [
      { id: 'z-hujan', title: 'Ketika turun hujan', arabic: 'اللَّهُمَّ صَيِّبًا نَافِعًا', latin: 'Allāhumma ṣayyiban nāfi‘ā', arti: 'Ya Allah, jadikanlah hujan ini hujan yang bermanfaat.', ref: 'HR. Bukhari no. 1032' },
      { id: 'z-setelah', title: 'Setelah hujan', arabic: 'مُطِرْنَا بِفَضْلِ اللَّهِ وَرَحْمَتِهِ', latin: 'Muṭirnā bifaḍlillāhi wa raḥmatih', arti: 'Kami diberi hujan karena karunia dan rahmat Allah.', ref: 'HR. Bukhari no. 846, Muslim no. 71' },
      { id: 'z-lebat', title: 'Hujan terlalu lebat', arabic: 'اللَّهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اللَّهُمَّ عَلَى الْآكَامِ وَالظِّرَابِ، وَبُطُونِ الْأَوْدِيَةِ، وَمَنَابِتِ الشَّجَرِ', latin: 'Allāhumma ḥawālainā wa lā ‘alainā, Allāhumma ‘alal-ākāmi waẓ-ẓirāb, wa buṭūnil-audiyah, wa manābitisy-syajar', arti: 'Ya Allah, (turunkanlah hujan) di sekitar kami, bukan di atas kami. Ya Allah, (turunkanlah) di dataran tinggi, perbukitan, lembah-lembah, dan tempat tumbuhnya pepohonan.', ref: 'HR. Bukhari no. 1013, Muslim no. 897' },
      { id: 'z-istisqa', title: 'Meminta hujan', arabic: 'اللَّهُمَّ أَغِثْنَا، اللَّهُمَّ أَغِثْنَا، اللَّهُمَّ أَغِثْنَا', latin: 'Allāhumma aghiṡnā ×3', arti: 'Ya Allah, turunkanlah hujan kepada kami.', ref: 'HR. Bukhari no. 1014' },
      { id: 'z-angin', title: 'Ketika angin bertiup kencang', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا، وَخَيْرَ مَا فِيهَا، وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا، وَشَرِّ مَا فِيهَا، وَشَرِّ مَا أُرْسِلَتْ بِهِ', latin: 'Allāhumma innī as’aluka khairahā, wa khaira mā fīhā, wa khaira mā ursilat bih, wa a‘ūżu bika min syarrihā, wa syarri mā fīhā, wa syarri mā ursilat bih', arti: 'Ya Allah, aku memohon kebaikan angin ini, kebaikan yang ada padanya, dan kebaikan yang dibawanya; dan aku berlindung dari keburukannya, keburukan yang ada padanya, dan keburukan yang dibawanya.', ref: 'HR. Muslim no. 899' },
      { id: 'z-petir', title: 'Mendengar petir', arabic: 'سُبْحَانَ الَّذِي يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيفَتِهِ', latin: 'Subḥānal-lażī yusabbiḥur-ra‘du biḥamdihī wal-malā’ikatu min khīfatih', arti: 'Mahasuci Allah yang guruh bertasbih dengan memuji-Nya, demikian pula para malaikat karena takut kepada-Nya.', ref: 'Atsar Abdullah bin Az-Zubair, diriwayatkan Malik dalam Al-Muwaththa’ (sanad shahih)' },
      { id: 'z-gerhana', title: 'Ketika gerhana', arti: 'Matahari dan bulan adalah dua tanda kebesaran Allah, tidak terjadi gerhana karena kematian atau kelahiran seseorang. Bila melihatnya, berdoalah kepada Allah, bertakbirlah, shalatlah, dan bersedekahlah.', ref: 'HR. Bukhari no. 1044, Muslim no. 901' },
    ],
  },
];

export const ALL_DOA: (Doa & { cat: string })[] = DOA_CATEGORIES.flatMap((c) => c.items.map((d) => ({ ...d, cat: c.id })));
