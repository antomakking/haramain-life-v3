/** Doa & wirid dari portal v2. */
type Bi = { id: string; en: string };

export interface DhikrText {
  title: Bi;
  note?: Bi;
  source?: string;
  arabic: string[];
  meaning: Bi;
  virtue?: Bi;
}

export interface TasbihItem {
  key: string;
  label: string;
  arabic: string;
}

export const ISTIGHFAR: DhikrText = {
  title: { id: '1. Istighfar & doa keselamatan (3x)', en: '1. Seeking forgiveness & peace (3x)' },
  note: { id: 'Dibaca sesudah salam', en: 'Recited after the salam' },
  arabic: [
    'أَسْتَغْفِرُ اللهَ الْعَظِيمَ الَّذِي لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
    'اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ',
  ],
  meaning: {
    id: 'Aku memohon ampun kepada Allah Yang Maha Agung. Ya Allah, Engkaulah As-Salam (Pemberi Keselamatan) dan dari-Mu keselamatan, Maha Berkah Engkau Wahai Pemilik Keagungan dan Kemuliaan.',
    en: 'I seek forgiveness from Allah the Almighty. O Allah, You are Peace and from You is all peace. Blessed are You, O Owner of Majesty and Honor.',
  },
};

export const TASBIH: TasbihItem[] = [
  { key: 'subhanallah', label: 'Subhanallah', arabic: 'سُبْحَانَ اللهِ' },
  { key: 'alhamdulillah', label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ' },
  { key: 'allahuakbar', label: 'Allahu Akbar', arabic: 'اللهُ أَكْبَرُ' },
];

export const TAHLIL: DhikrText = {
  title: { id: '3. Penyempurna dzikir ke-100', en: '3. Completing the 100th dhikr' },
  source: 'HR. Muslim no. 597',
  arabic: ['لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ'],
  meaning: {
    id: 'Tiada ilah yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Bagi-Nya segala kerajaan dan bagi-Nya segala pujian, dan Dia Maha Kuasa atas segala sesuatu.',
    en: 'None has the right to be worshipped except Allah alone, without partner, to Him belongs the Kingdom and all praises, and He is over all things Able.',
  },
};

export const SAYYIDUL: DhikrText = {
  title: { id: 'Sayyidul Istighfar (penghulu doa taubat)', en: 'Sayyidul Istighfar (master of repentance)' },
  source: 'HR. Bukhari no. 6306',
  arabic: [
    'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ',
  ],
  meaning: {
    id: 'Ya Allah, Engkaulah Tuhanku, tiada tuhan selain Engkau. Engkau yang menciptakan aku dan aku adalah hamba-Mu. Aku memegang teguh perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan yang telah kuperbuat. Aku mengakui segala nikmat-Mu kepadaku dan aku mengakui segala dosaku, maka ampunilah aku, sesungguhnya tiada yang dapat mengampuni dosa selain Engkau.',
    en: 'O Allah, You are my Lord, none has the right to be worshipped but You. You created me and I am Your servant, and I abide by Your covenant and promise as best as I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
  },
  virtue: {
    id: 'Keutamaan: siapa membacanya di pagi/petang hari dengan penuh keyakinan lalu wafat pada hari itu, ia termasuk penghuni surga.',
    en: 'Virtue: whoever says it with conviction in the morning or evening and dies that day will be among the people of Paradise.',
  },
};

export const MASJID_DUA: DhikrText[] = [
  {
    title: { id: 'Doa masuk masjid', en: 'Dua for entering the mosque' },
    note: { id: 'Mendahulukan kaki kanan', en: 'Enter with the right foot' },
    source: 'HR. Muslim no. 713',
    arabic: ['اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ'],
    meaning: { id: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.', en: 'O Allah, open for me the gates of Your mercy.' },
  },
  {
    title: { id: 'Doa keluar masjid', en: 'Dua for leaving the mosque' },
    note: { id: 'Mendahulukan kaki kiri', en: 'Leave with the left foot' },
    source: 'HR. Muslim no. 713',
    arabic: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ'],
    meaning: { id: 'Ya Allah, sesungguhnya aku memohon keutamaan dan karunia dari-Mu.', en: 'O Allah, I ask You from Your bounty and favor.' },
  },
];

export const MASJID_ADAB: Bi[] = [
  {
    id: 'Melangkahkan kaki kanan terlebih dahulu sambil bershalawat dan membaca doa masuk masjid.',
    en: 'Step in with the right foot while sending blessings on the Prophet and reciting the entry dua.',
  },
  {
    id: 'Shalat sunnah Tahiyyatul Masjid 2 rakaat sebelum duduk (di Masjidil Haram, disunnahkan thawaf jika memungkinkan).',
    en: 'Pray two rakats of Tahiyyatul Masjid before sitting (at Masjidil Haram, tawaf is recommended when possible).',
  },
  {
    id: 'Berpakaian sopan, bersih, dan harum, serta merendahkan suara demi kenyamanan sesama jamaah.',
    en: 'Dress modestly, cleanly and pleasantly, and keep your voice low for fellow worshippers.',
  },
];

export const AYAT_KURSI: DhikrText = {
  title: { id: 'Ayat Kursi (QS. Al-Baqarah: 255)', en: 'Ayat Al-Kursi (Al-Baqarah 2:255)' },
  note: { id: "Ayat teragung dalam Al-Qur'an", en: 'The greatest verse of the Quran' },
  arabic: [
    'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
  ],
  meaning: {
    id: "Allah, tidak ada tuhan selain Dia. Yang Mahahidup, Yang terus menerus mengurus (makhluk-Nya), tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan apa yang ada di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka, dan mereka tidak mengetahui sesuatu apa pun tentang ilmu-Nya melainkan apa yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi. Dan Dia tidak merasa berat memelihara keduanya, dan Dia Mahatinggi, Mahabesar.",
    en: 'Allah! There is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
  },
  virtue: {
    id: "Keutamaan: siapa membaca Ayat Kursi setiap selesai shalat fardhu, tidak ada yang menghalanginya masuk surga selain kematian (HR. An-Nasa'i).",
    en: "Virtue: whoever recites Ayat Al-Kursi after every obligatory prayer, nothing prevents them from entering Paradise except death (An-Nasa'i).",
  },
};
