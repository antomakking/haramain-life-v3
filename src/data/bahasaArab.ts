/**
 * Belajar bahasa Arab untuk percakapan selama haji & umrah.
 * Setiap frasa punya dua versi:
 * - fusha: bahasa Arab baku (dipahami semua orang Arab, juga petugas dari negara lain)
 * - amm  : ammiyah Saudi, terutama logat Hijaz (Makkah, Madinah, Jeddah);
 *          bila ada beda mencolok dengan logat Najd (Riyadh) disebut di catatan.
 * Latin memakai ejaan yang mudah dibaca orang Indonesia:
 * sy = ش, dz = ذ, ts = ث, dh = ض, zh = ظ, ' = ع, gh = غ, kh = خ.
 * Pada logat Saudi, ق sering dibaca "g" (gahwah, garib).
 */

export type ArabMode = 'amm' | 'fusha';
type T = { id: string; en: string };

export interface Variant {
  ar: string;
  lat: string;
}

export interface Phrase {
  key: string;
  mean: T;
  fusha: Variant;
  amm: Variant;
  note?: T;
}

export interface PhraseCategory {
  id: string;
  title: T;
  desc: T;
  phrases: Phrase[];
}

export interface DialogLine {
  /** 'me' = jamaah (Anda), 'them' = lawan bicara */
  who: 'me' | 'them';
  mean: T;
  fusha: Variant;
  amm: Variant;
}

export interface Dialog {
  id: string;
  title: T;
  scene: T;
  /** Sebutan lawan bicara. */
  them: T;
  lines: DialogLine[];
}

export interface HeardPhrase {
  ar: string;
  lat: string;
  mean: T;
  who: T;
}

/** Pembuat frasa ringkas: [id, en, fusha ar, fusha latin, ammiyah ar, ammiyah latin, catatan id?, catatan en?] */
function P(cat: string, n: number, row: [string, string, string, string, string, string, string?, string?]): Phrase {
  const [id, en, far, flat, aar, alat, nid, nen] = row;
  return {
    key: `${cat}-${n}`,
    mean: { id, en },
    fusha: { ar: far, lat: flat },
    amm: { ar: aar, lat: alat },
    note: nid ? { id: nid, en: nen ?? nid } : undefined,
  };
}

function cat(id: string, title: T, desc: T, rows: Parameters<typeof P>[2][]): PhraseCategory {
  return { id, title, desc, phrases: rows.map((r, i) => P(id, i + 1, r)) };
}

export const CATEGORIES: PhraseCategory[] = [
  cat('salam', { id: 'Salam & Sopan Santun', en: 'Greetings & Courtesy' }, { id: 'Menyapa, berterima kasih, minta maaf', en: 'Greeting, thanking, apologising' }, [
    ['Assalamu‘alaikum', 'Peace be upon you', 'السَّلامُ عَلَيْكُم', "assalāmu 'alaikum", 'السلام عليكم', "salām 'alēkum"],
    ['Wa‘alaikumussalam (jawaban salam)', 'And upon you be peace (reply)', 'وَعَلَيْكُمُ السَّلام', "wa 'alaikumus salām", 'وعليكم السلام', "wa 'alēkum as-salām"],
    [
      'Selamat datang',
      'Welcome',
      'أَهْلًا وَسَهْلًا',
      'ahlan wa sahlan',
      'حيّاك الله',
      'hayyāk allāh',
      'Jawab dengan “Allāh yihayyīk” (semoga Allah memuliakanmu juga).',
      'Reply with “Allāh yihayyīk”.',
    ],
    [
      'Apa kabar? (ke laki-laki)',
      'How are you? (to a man)',
      'كَيْفَ حَالُك؟',
      'kaifa hāluk?',
      'كيفك؟',
      'kēfak?',
      'Ke perempuan: “kēfik?”. Di Riyadh lebih sering “wesy lōnak?”.',
      'To a woman: “kēfik?”. In Riyadh people often say “wesh lōnak?”.',
    ],
    ['Baik, alhamdulillah', 'Fine, praise be to God', 'بِخَيْر، الحَمْدُ لله', 'bikhair, alhamdulillāh', 'تمام، الحمد لله', 'tamām, alhamdulillāh'],
    [
      'Terima kasih',
      'Thank you',
      'شُكْرًا جَزِيلًا',
      'syukran jazīlan',
      'مشكور / يعطيك العافية',
      "masykūr / ya'ṭīk al-'āfiyah",
      '“Ya‘ṭīk al-‘āfiyah” (semoga Allah memberimu kesehatan) sangat umum untuk berterima kasih kepada petugas atau penjual.',
      '“Yaʿṭīk al-ʿāfiyah” (God give you health) is a common thank-you to staff or sellers.',
    ],
    ['Sama-sama', "You're welcome", 'عَفْوًا', "'afwan", 'العفو / حيّاك', "al-'afu / hayyāk"],
    ['Permisi / tolong', 'Excuse me / please', 'مِنْ فَضْلِك', 'min fadhlik', 'لو سمحت', 'lau samaht'],
    ['Maaf', 'Sorry', 'آسِف', 'āsif', 'معليش / سامحني', "ma'lēsy / sāmihni"],
    [
      'Semoga Allah menerima ibadah kita',
      'May Allah accept from us and you',
      'تَقَبَّلَ اللهُ مِنَّا وَمِنْكُم',
      'taqabbalallāhu minnā wa minkum',
      'الله يتقبّل منا ومنك',
      'allāh yitqabbal minnā wa minnak',
    ],
    ['Saya dari Indonesia', "I'm from Indonesia", 'أَنَا مِنْ إِنْدُونِيسِيَا', 'ana min indūnīsiyā', 'أنا إندونيسي', 'ana indūnīsi', 'Perempuan: “ana indūnīsiyyah”.', 'Female: “ana indūnīsiyyah”.'],
    ['Siapa nama Anda?', 'What is your name?', 'مَا اسْمُك؟', 'masmuk?', 'إيش اسمك؟', 'ēsy ismak?'],
    ['Semoga Allah membalas kebaikanmu', 'May Allah reward you', 'جَزَاكَ اللهُ خَيْرًا', 'jazākallāhu khairan', 'جزاك الله خير', 'jazāk allāh khēr', 'Jawabannya: “wa iyyāk” (begitu pula engkau).', 'Reply: “wa iyyāk” (and you too).'],
    ['Selamat tinggal', 'Goodbye', 'مَعَ السَّلامَة', "ma'as salāmah", 'مع السلامة / في أمان الله', "ma'as salāmah / fī amānillāh"],
  ]),

  cat('dasar', { id: 'Kata Penting', en: 'Essentials' }, { id: 'Ya, tidak, mau, ada, tidak mengerti', en: 'Yes, no, want, there is, I don’t understand' }, [
    ['Ya', 'Yes', 'نَعَم', "na'am", 'إيوه / إيه', 'aiwah / ēh'],
    ['Tidak', 'No', 'لا', 'lā', 'لا', 'lā'],
    ['Baik / oke', 'OK', 'حَسَنًا', 'hasanan', 'طيب / تمام', 'ṭayyib / tamām'],
    ['Saya tidak mengerti', "I don't understand", 'لا أَفْهَم', 'lā afham', 'ما فهمت', 'mā fhimt'],
    ['Pelan-pelan, tolong', 'Slowly, please', 'تَكَلَّمْ بِبُطْء مِنْ فَضْلِك', "takallam bibuṭ' min fadhlik", 'شوي شوي لو سمحت', 'syuwai syuwai lau samaht'],
    [
      'Bisa bahasa Inggris?',
      'Do you speak English?',
      'هَلْ تَتَكَلَّمُ الإِنْجِلِيزِيَّة؟',
      'hal tatakallamul injilīziyyah?',
      'تعرف إنجليزي؟',
      "ta'rif ingilīzi?",
      'Ganti “ingilīzi” dengan “indūnīsi” untuk bahasa Indonesia — banyak pedagang di sekitar Haram bisa sedikit bahasa Indonesia.',
      'Swap “ingilīzi” for “indūnīsi” to ask about Indonesian.',
    ],
    ['Saya mau …', 'I want …', 'أُرِيدُ …', 'urīdu …', 'أبغى …', 'abgha …', 'Di Riyadh juga terdengar “abi …”.', 'In Riyadh you may also hear “abi …”.'],
    ['Ada …?', 'Is there …?', 'هَلْ يُوجَدُ …؟', 'hal yūjad …?', 'فيه …؟', 'fīh …?'],
    ['Tidak ada', 'There isn’t', 'لا يُوجَد', 'lā yūjad', 'ما فيه', 'mā fīh'],
    ['Sekarang', 'Now', 'الآن', 'al-ān', 'الحين / دحين', 'al-hīn / dahīn', '“Dahīn” khas logat Hijaz (Makkah–Madinah).', '“Dahīn” is typical Hijazi.'],
    ['Nanti / sebentar lagi', 'Later', 'بَعْدَ قَلِيل', "ba'da qalīl", 'بعدين', "ba'dēn"],
    ['Apa ini?', 'What is this?', 'مَا هَذَا؟', 'mā hādzā?', 'إيش هذا؟', 'ēsy hādza?'],
    ['Tunggu sebentar', 'Wait a moment', 'اِنْتَظِرْ قَلِيلًا', 'intazhir qalīlan', 'لحظة / استنّى شوي', 'lahzhah / istanna syuwai'],
    ['Tidak apa-apa', 'No problem', 'لا بَأْس', "lā ba's", 'ما فيه مشكلة / عادي', "mā fīh musykilah / 'ādi"],
  ]),

  cat('masjid', { id: 'Di Masjid & Haram', en: 'At the Mosque & Haram' }, { id: 'Pintu, toilet, zamzam, tempat shalat', en: 'Gates, toilets, Zamzam, prayer areas' }, [
    ['Di mana pintu King Fahd?', 'Where is King Fahd Gate?', 'أَيْنَ بَابُ المَلِكِ فَهْد؟', 'aina bābul malik fahd?', 'فين باب الملك فهد؟', 'fēn bāb al-malik fahd?'],
    ['Ini pintu nomor berapa?', 'What number is this gate?', 'مَا رَقْمُ هَذَا البَاب؟', 'mā raqmu hādzal bāb?', 'هذا باب كم؟', 'hādza bāb kam?'],
    ['Di mana toilet / tempat wudhu?', 'Where are the toilets / ablution area?', 'أَيْنَ دَوْرَاتُ المِيَاه؟', 'aina daurātul miyāh?', 'فين دورات المياه؟', 'fēn daurāt al-miyāh?'],
    ['Di mana air zamzam?', 'Where is the Zamzam water?', 'أَيْنَ مَاءُ زَمْزَم؟', "aina mā'u zamzam?", 'فين موية زمزم؟', 'fēn mōyat zamzam?', '“Mōyah” = air dalam logat Saudi.', '“Mōyah” = water in Saudi dialect.'],
    [
      'Di mana tempat shalat wanita?',
      "Where is the women's prayer area?",
      'أَيْنَ مُصَلَّى النِّسَاء؟',
      "aina mushallan nisā'?",
      'فين مصلى الحريم؟',
      'fēn mushalla al-harīm?',
      '“Harīm” artinya kaum wanita — berbeda dengan “haram”.',
      '“Harīm” means women — not “haram”.',
    ],
    ['Di mana arah kiblat?', 'Where is the qibla?', 'أَيْنَ القِبْلَة؟', 'aina al-qiblah?', 'فين القبلة؟', 'fēn al-qiblah?'],
    ['Berapa lama lagi iqamah?', 'How long until the iqama?', 'كَمْ بَقِيَ عَلَى الإِقَامَة؟', "kam baqiya 'alal iqāmah?", 'كم باقي على الإقامة؟', "kam bāgi 'ala al-iqāmah?"],
    ['Tempat ini ada orangnya?', 'Is this place taken?', 'هَلْ هَذَا المَكَانُ مَحْجُوز؟', 'hal hādzal makānu mahjūz?', 'فيه أحد هنا؟', 'fīh ahad hina?'],
    ['Boleh saya duduk di sini?', 'May I sit here?', 'هَلْ يُمْكِنُنِي الجُلُوسُ هُنَا؟', 'hal yumkinunil julūsu hunā?', 'ممكن أجلس هنا؟', 'mumkin ajlis hina?'],
    ['Di mana saya taruh sandal?', 'Where do I put my sandals?', 'أَيْنَ أَضَعُ النِّعَال؟', "aina adha'un ni'āl?", 'فين أحط النعال؟', "fēn ahuṭṭ an-ni'āl?"],
    ['Di mana kursi roda?', 'Where can I get a wheelchair?', 'أَيْنَ أَجِدُ كُرْسِيًّا مُتَحَرِّكًا؟', 'aina ajidu kursiyyan mutaharrikan?', 'فين ألاقي كرسي متحرك؟', 'fēn alāgi kursi mutaharrik?', '“Alāgi” = menemukan (logat Hijaz; di Riyadh “algā”).', '“Alāgi” = to find (Hijazi; Riyadh “algā”).'],
    ['Dari mana mulai sa‘i?', "Where does sa'i start?", 'أَيْنَ بِدَايَةُ السَّعْي؟', "aina bidāyatus sa'yi?", 'من فين نبدأ السعي؟', "min fēn nibda as-sa'i?"],
    ['Tawaf di lantai berapa?', 'Which floor is tawaf on?', 'فِي أَيِّ طَابِقٍ الطَّوَاف؟', 'fī ayyi ṭābiqin aṭ-ṭawāf?', 'الطواف في أي دور؟', 'aṭ-ṭawāf fi ayy dōr?', '“Dōr” = lantai.', '“Dōr” = floor.'],
  ]),

  cat('transport', { id: 'Taksi & Transportasi', en: 'Taxi & Transport' }, { id: 'Tawar ongkos, arahkan sopir, naik bus', en: 'Fares, directing the driver, buses' }, [
    ['Ke Masjidil Haram berapa?', 'How much to the Haram?', 'كَمِ الأُجْرَةُ إِلَى الحَرَم؟', 'kamil ujratu ilal haram?', 'بكم توديني الحرم؟', 'bikam twaddīni al-haram?', 'Sepakati harga sebelum naik bila taksi tidak memakai argo.', 'Agree on the fare before getting in if there is no meter.'],
    ['Tolong antar ke hotel ini', 'Please take me to this hotel', 'أَوْصِلْنِي إِلَى هَذَا الفُنْدُقِ مِنْ فَضْلِك', 'aushilnī ilā hādzal funduqi min fadhlik', 'ودّيني هذا الفندق لو سمحت', 'waddīni hādza al-funduq lau samaht'],
    ['Tolong nyalakan argo', 'Please turn on the meter', 'شَغِّلِ العَدَّادَ مِنْ فَضْلِك', "syaghghilil 'addāda min fadhlik", 'شغّل العداد لو سمحت', "syaghghil al-'addād lau samaht"],
    ['Berhenti di sini', 'Stop here', 'قِفْ هُنَا', 'qif hunā', 'وقّف هنا', 'waqqif hina'],
    ['Belok kanan / kiri', 'Turn right / left', 'اِنْعَطِفْ يَمِينًا / يَسَارًا', "in'aṭif yamīnan / yasāran", 'لِفّ يمين / يسار', 'liff yamīn / yasār'],
    ['Lurus terus', 'Straight ahead', 'إِلَى الأَمَامِ مُبَاشَرَة', 'ilal amāmi mubāsyarah', 'على طول', "'ala ṭūl"],
    ['Pelan-pelan saja', 'Slow down, please', 'بِبُطْء مِنْ فَضْلِك', "bibuṭ' min fadhlik", 'على مهلك', "'ala mahlak"],
    ['Di mana halte bus?', 'Where is the bus stop?', 'أَيْنَ مَوْقِفُ الحَافِلَات؟', 'aina mauqiful hāfilāt?', 'فين موقف الباص؟', 'fēn mauqif al-bāṣ?'],
    ['Bus ini ke Masjid Quba?', 'Does this bus go to Quba Mosque?', 'هَلْ تَذْهَبُ هَذِهِ الحَافِلَةُ إِلَى مَسْجِدِ قُبَاء؟', "hal tadzhabu hādzihil hāfilatu ilā masjidi qubā'?", 'الباص هذا يروح قباء؟', 'al-bāṣ hādza yirūh qubā?'],
    ['Saya mau ke bandara', 'I want to go to the airport', 'أُرِيدُ الذَّهَابَ إِلَى المَطَار', 'urīdudz dzahāba ilal maṭār', 'أبغى أروح المطار', 'abgha arūh al-maṭār'],
  ]),

  cat('hotel', { id: 'Di Hotel', en: 'At the Hotel' }, { id: 'Check-in, kamar, AC, sarapan', en: 'Check-in, room, AC, breakfast' }, [
    ['Saya punya pesanan atas nama …', 'I have a booking under …', 'لَدَيَّ حَجْزٌ بِاسْمِ …', 'ladayya hajzun bismi …', 'عندي حجز باسم …', "'indi hajz bism …"],
    ['Nomor kamar saya …', 'My room number is …', 'رَقْمُ غُرْفَتِي …', 'raqmu ghurfatī …', 'غرفتي رقم …', 'ghurfati raqm …'],
    ['Kunci kamar saya tidak bisa', "My room key doesn't work", 'مِفْتَاحُ الغُرْفَةِ لا يَعْمَل', "miftāhul ghurfati lā ya'mal", 'الكرت ما يشتغل', 'al-kart mā yisytaghil', '“Kart” = kartu kunci.', '“Kart” = key card.'],
    ['AC tidak berfungsi', "The AC isn't working", 'المُكَيِّفُ لا يَعْمَل', "al-mukayyifu lā ya'mal", 'المكيف خربان', 'al-mukayyif kharbān'],
    ['Tolong minta handuk', 'A towel, please', 'أُرِيدُ مِنْشَفَةً مِنْ فَضْلِك', 'urīdu minsyafatan min fadhlik', 'أبغى فوطة لو سمحت', 'abgha fūṭah lau samaht'],
    ['Apa sandi Wi-Fi?', "What's the Wi-Fi password?", 'مَا كَلِمَةُ مُرُورِ الوَاي فَاي؟', 'mā kalimatu murūril wai fai?', 'إيش الرقم السري حق الواي فاي؟', 'ēsy ar-raqam as-sirri hagg al-wai fai?', '“Hagg” = milik (logat Saudi).', '“Hagg” = belonging to (Saudi).'],
    ['Sarapan jam berapa?', 'What time is breakfast?', 'مَتَى الفُطُور؟', 'matal fuṭūr?', 'الفطور متى؟', 'al-fuṭūr matā?'],
    ['Check-out jam berapa?', 'What time is check-out?', 'مَتَى مَوْعِدُ المُغَادَرَة؟', "matā mau'idul mughādarah?", 'التشيك أوت متى؟', 'at-tsyek aut matā?'],
    ['Boleh titip koper di sini?', 'Can I leave my bags here?', 'هَلْ يُمْكِنُنِي تَرْكُ الحَقَائِبِ هُنَا؟', "hal yumkinunī tarkul haqā'ibi hunā?", 'ممكن أخلّي الشنط هنا؟', 'mumkin akhalli asy-syunaṭ hina?'],
    ['Di mana lift?', 'Where is the elevator?', 'أَيْنَ المِصْعَد؟', "aina al-mish'ad?", 'فين الأسانسير؟', 'fēn al-asansēr?'],
  ]),

  cat('belanja', { id: 'Belanja & Tawar-menawar', en: 'Shopping & Bargaining' }, { id: 'Harga, menawar, ukuran, bayar kartu', en: 'Prices, bargaining, sizes, paying by card' }, [
    ['Berapa harganya?', 'How much is this?', 'بِكَمْ هَذَا؟', 'bikam hādzā?', 'بكم هادا؟', 'bikam hāda?', 'Di Riyadh: “bikam dzā?”.', 'In Riyadh: “bikam dhā?”.'],
    ['Mahal sekali', "That's very expensive", 'هَذَا غَالٍ جِدًّا', 'hādzā ghālin jiddan', 'غالي مرة', 'ghāli marrah', '“Marrah” = sangat (logat Saudi).', '“Marrah” = very (Saudi).'],
    ['Harga terakhir berapa?', "What's your best price?", 'مَا آخِرُ سِعْر؟', "mā ākhiru si'r?", 'كم آخر سعر؟', "kam ākhir si'r?", 'Kalimat paling berguna untuk menawar.', 'The most useful bargaining phrase.'],
    ['Bisa kurangi sedikit?', 'Can you lower it a bit?', 'هَلْ يُمْكِنُ أَنْ تُخَفِّضَ السِّعْر؟', "hal yumkinu an tukhaffidhas si'r?", 'نزّل شوي', 'nazzil syuwai'],
    ['Saya ambil dua', "I'll take two", 'سَآخُذُ اثْنَيْن', "sa'ākhudzu itsnain", 'بآخذ ثنين', "ba'ākhudz tsnēn"],
    ['Ada ukuran lebih besar / kecil?', 'Is there a bigger / smaller size?', 'هَلْ يُوجَدُ مَقَاسٌ أَكْبَرُ / أَصْغَر؟', 'hal yūjadu maqāsun akbaru / ashghar?', 'فيه مقاس أكبر / أصغر؟', 'fīh maqās akbar / ashghar?'],
    ['Ada warna lain?', 'Is there another colour?', 'هَلْ يُوجَدُ لَوْنٌ آخَر؟', 'hal yūjadu launun ākhar?', 'فيه لون ثاني؟', 'fīh lōn tsāni?'],
    ['Boleh saya coba?', 'Can I try it?', 'هَلْ يُمْكِنُنِي تَجْرِبَتُه؟', 'hal yumkinunī tajribatuh?', 'ممكن أجرّبه؟', 'mumkin ajarribuh?'],
    [
      'Bisa bayar pakai kartu?',
      'Can I pay by card?',
      'هَلْ أَسْتَطِيعُ الدَّفْعَ بِالبِطَاقَة؟',
      "hal astaṭī'ud daf'a bil biṭāqah?",
      'ينفع شبكة؟',
      "yinfa' syabakah?",
      'Di Saudi, bayar kartu disebut “syabakah” (jaringan) atau “mada”.',
      'In Saudi, card payment is called “shabakah” or “mada”.',
    ],
    ['Ada uang kecil (kembalian)?', 'Do you have change?', 'هَلْ لَدَيْكَ فَكَّة؟', 'hal ladaika fakkah?', 'معك فكّة؟', "ma'ak fakkah?"],
    ['Minta kantong plastik', 'A bag, please', 'أُرِيدُ كِيسًا مِنْ فَضْلِك', 'urīdu kīsan min fadhlik', 'عطني كيس لو سمحت', "'aṭni kīs lau samaht"],
    ['Saya hanya lihat-lihat', "I'm just looking", 'أَنَا أَتَفَرَّجُ فَقَط', 'ana atafarraju faqaṭ', 'بس أتفرّج', 'bass atfarraj'],
    ['Ajwa yang paling bagus yang mana?', 'Which Ajwa is the best?', 'أَيُّ عَجْوَةٍ أَفْضَل؟', "ayyu 'ajwatin afdhal?", 'وش أحسن عجوة؟', "wesy ahsan 'ajwah?"],
    ['Bisa diantar ke hotel?', 'Can you deliver to my hotel?', 'هَلْ يُمْكِنُ التَّوْصِيلُ إِلَى الفُنْدُق؟', 'hal yumkinut taushīlu ilal funduq?', 'توصّلون للفندق؟', 'twashshilūn lil-funduq?'],
    ['Minta struknya', 'The receipt, please', 'أُرِيدُ الفَاتُورَة', 'urīdul fātūrah', 'عطني الفاتورة', "'aṭni al-fātūrah"],
  ]),

  cat('makan', { id: 'Restoran & Makanan', en: 'Restaurants & Food' }, { id: 'Pesan, tidak pedas, bungkus, bayar', en: 'Ordering, not spicy, takeaway, paying' }, [
    ['Minta menunya', 'The menu, please', 'أُرِيدُ قَائِمَةَ الطَّعَام', "urīdu qā'imataṭ ṭa'ām", 'عطني المنيو', "'aṭni al-minyu"],
    ['Saya mau ini', 'I want this', 'أُرِيدُ هَذَا', 'urīdu hādzā', 'أبغى هذا', 'abgha hādza'],
    ['Satu nasi mandi ayam', 'One chicken mandi', 'طَبَقُ مَنْدِي دَجَاجٍ وَاحِد', 'ṭabaqu mandī dajājin wāhid', 'واحد مندي دجاج', 'wāhid mandi dajāj'],
    ['Tidak pedas', 'Not spicy', 'بِدُونِ فُلْفُلٍ حَارّ', 'bidūni fulfulin hārr', 'بدون حار', 'bidūn hārr'],
    ['Dibungkus', 'Takeaway', 'لِلأَخْذ', 'lil-akhdz', 'سفري', 'safari', 'Lawan katanya “mahalli” = makan di tempat.', 'Opposite: “mahalli” = eat in.'],
    ['Makan di sini', 'Eat in', 'سَآكُلُ هُنَا', "sa'ākulu hunā", 'محلّي', 'mahalli'],
    ['Minta air putih', 'Water, please', 'مَاءً مِنْ فَضْلِك', "mā'an min fadhlik", 'موية لو سمحت', 'mōyah lau samaht'],
    ['Teh / kopi Arab', 'Tea / Arabic coffee', 'شَاي / قَهْوَةٌ عَرَبِيَّة', "syāy / qahwah 'arabiyyah", 'شاهي / قهوة', 'syāhi / gahwah'],
    ['Minta tagihannya', 'The bill, please', 'الحِسَابُ مِنْ فَضْلِك', 'al-hisābu min fadhlik', 'الحساب لو سمحت', 'al-hisāb lau samaht'],
    ['Enak sekali', 'Very tasty', 'لَذِيذٌ جِدًّا', 'ladzīdzun jiddan', 'لذيذ مرة', 'ladzīdz marrah'],
    ['Sudah kenyang, alhamdulillah', "I'm full, praise God", 'شَبِعْتُ، الحَمْدُ لله', "syabi'tu, alhamdulillāh", 'شبعت الحمد لله', "syibi't, alhamdulillāh"],
  ]),

  cat('angka', { id: 'Angka & Uang', en: 'Numbers & Money' }, { id: 'Satu sampai seribu, riyal', en: 'One to a thousand, riyals' }, [
    ['1 — satu', '1 — one', 'وَاحِد', 'wāhid', 'واحد', 'wāhid'],
    ['2 — dua', '2 — two', 'اِثْنَان', 'itsnān', 'ثنين', 'tsnēn'],
    ['3 — tiga', '3 — three', 'ثَلَاثَة', 'tsalātsah', 'ثلاثة', 'talātah', 'Logat Hijaz membaca ث sebagai “t”.', 'Hijazi pronounces ث as “t”.'],
    ['4 — empat', '4 — four', 'أَرْبَعَة', "arba'ah", 'أربعة', "arba'ah"],
    ['5 — lima', '5 — five', 'خَمْسَة', 'khamsah', 'خمسة', 'khamsah'],
    ['6 — enam', '6 — six', 'سِتَّة', 'sittah', 'ستة', 'sittah'],
    ['7 — tujuh', '7 — seven', 'سَبْعَة', "sab'ah", 'سبعة', "sab'ah"],
    ['8 — delapan', '8 — eight', 'ثَمَانِيَة', 'tsamāniyah', 'ثمانية', 'tamānyah'],
    ['9 — sembilan', '9 — nine', 'تِسْعَة', "tis'ah", 'تسعة', "tis'ah"],
    ['10 — sepuluh', '10 — ten', 'عَشَرَة', "'asyarah", 'عشرة', "'asyarah"],
    ['15 — lima belas', '15 — fifteen', 'خَمْسَةَ عَشَر', "khamsata 'asyar", 'خمستعش', "khamsta'sy"],
    ['20 — dua puluh', '20 — twenty', 'عِشْرُون', "'isyrūn", 'عشرين', "'isyrīn"],
    ['50 — lima puluh', '50 — fifty', 'خَمْسُون', 'khamsūn', 'خمسين', 'khamsīn'],
    ['100 — seratus', '100 — a hundred', 'مِئَة', "mi'ah", 'مية', 'miyah'],
    ['1.000 — seribu', '1,000 — a thousand', 'أَلْف', 'alf', 'ألف', 'alf'],
    ['Riyal / setengah', 'Riyal / half', 'رِيَال / نِصْف', 'riyāl / nishf', 'ريال / نص', 'riyāl / nush'],
  ]),

  cat('arah', { id: 'Arah & Tersesat', en: 'Directions & Getting Lost' }, { id: 'Tanya jalan, terpisah dari rombongan', en: 'Asking the way, separated from your group' }, [
    ['Saya tersesat', "I'm lost", 'أَنَا تَائِه', "ana tā'ih", 'أنا ضايع', "ana dhāyi'"],
    ['Saya terpisah dari rombongan', 'I got separated from my group', 'اِنْفَصَلْتُ عَنْ مَجْمُوعَتِي', "infashaltu 'an majmū'atī", 'ضيّعت جماعتي', "dhayya't jamā'ati"],
    ['Di mana …?', 'Where is …?', 'أَيْنَ …؟', 'aina …?', 'فين …؟', 'fēn …?', 'Di Riyadh: “wēn …?”.', 'In Riyadh: “wēn …?”.'],
    ['Jauh?', 'Is it far?', 'هَلْ هُوَ بَعِيد؟', "hal huwa ba'īd?", 'بعيد؟', "ba'īd?"],
    ['Dekat', 'Near', 'قَرِيب', 'qarīb', 'قريب', 'garīb'],
    ['Jalan kaki berapa menit?', 'How many minutes on foot?', 'كَمْ دَقِيقَةً مَشْيًا؟', 'kam daqīqatan masyyan?', 'كم دقيقة مشي؟', 'kam dagīgah masyi?'],
    ['Bisa tunjukkan di peta?', 'Can you show me on the map?', 'هَلْ يُمْكِنُكَ أَنْ تُرِيَنِي عَلَى الخَرِيطَة؟', "hal yumkinuka an turiyanī 'alal kharīṭah?", 'ممكن توريني في الخريطة؟', 'mumkin twarrīni fil-kharīṭah?'],
    ['Kanan / kiri / depan / belakang', 'Right / left / front / behind', 'يَمِين / يَسَار / أَمَام / خَلْف', 'yamīn / yasār / amām / khalf', 'يمين / يسار / قدّام / ورا', 'yamīn / yasār / guddām / wara'],
    ['Di sini / di sana', 'Here / there', 'هُنَا / هُنَاك', 'hunā / hunāk', 'هنا / هناك', 'hina / hināk'],
    ['Hotel saya dekat pintu …', 'My hotel is near gate …', 'فُنْدُقِي قُرْبَ بَابِ …', 'funduqī qurba bābi …', 'فندقي جنب باب …', 'funduqi jamb bāb …'],
  ]),

  cat('sehat', { id: 'Kesehatan & Darurat', en: 'Health & Emergencies' }, { id: 'Sakit, apotek, kehilangan barang', en: 'Illness, pharmacy, lost items' }, [
    ['Tolong!', 'Help!', 'النَّجْدَة!', 'an-najdah!', 'ساعدوني!', "sā'idūni!"],
    ['Saya sakit', "I'm ill", 'أَنَا مَرِيض', 'ana marīdh', 'أنا تعبان', "ana ta'bān", 'Perempuan: “marīdhah” / “ta‘bānah”.', 'Female: “marīdhah” / “taʿbānah”.'],
    ['Panggil ambulans', 'Call an ambulance', 'اِتَّصِلْ بِالإِسْعَاف', "ittashil bil-is'āf", 'كلّم الإسعاف', "kallim al-is'āf", 'Nomor ambulans: 997, darurat terpadu: 911.', 'Ambulance: 997, unified emergency: 911.'],
    ['Saya butuh dokter', 'I need a doctor', 'أَحْتَاجُ إِلَى طَبِيب', 'ahtāju ilā ṭabīb', 'أبغى دكتور', 'abgha diktōr'],
    ['Di mana apotek?', 'Where is the pharmacy?', 'أَيْنَ الصَّيْدَلِيَّة؟', 'aina ash-shaidaliyyah?', 'فين الصيدلية؟', 'fēn ash-shaidaliyyah?'],
    ['Saya sakit kepala', 'I have a headache', 'عِنْدِي صُدَاع', "'indī shudā'", 'عندي صداع', "'indi shudā'"],
    ['Saya demam', 'I have a fever', 'عِنْدِي حُمَّى', "'indī hummā", 'عندي حرارة', "'indi harārah"],
    ['Saya batuk / pilek', 'I have a cough / a cold', 'عِنْدِي سُعَال / زُكَام', "'indī su'āl / zukām", 'عندي كحّة / زكام', "'indi kahhah / zukām"],
    ['Kaki saya sakit', 'My foot hurts', 'رِجْلِي تُؤْلِمُنِي', "rijlī tu'limunī", 'رجلي توجعني', "rijli tuja'ni"],
    ['Saya pusing', 'I feel dizzy', 'أَشْعُرُ بِالدُّوَار', "asy'uru bid-duwār", 'أنا دايخ', 'ana dāyikh'],
    ['Paspor saya hilang', "I've lost my passport", 'فَقَدْتُ جَوَازَ سَفَرِي', 'faqadtu jawāza safarī', 'ضاع جوازي', "dhā' jawāzi"],
    ['HP saya hilang', "I've lost my phone", 'فَقَدْتُ هَاتِفِي', 'faqadtu hātifī', 'ضاع جوالي', "dhā' jawwāli"],
    ['Saya alergi …', "I'm allergic to …", 'عِنْدِي حَسَاسِيَّةٌ مِنْ …', "'indī hasāsiyyatun min …", 'عندي حساسية من …', "'indi hasāsiyyah min …"],
    ['Di mana kantor polisi?', 'Where is the police station?', 'أَيْنَ مَرْكَزُ الشُّرْطَة؟', 'aina markazusy syurṭah?', 'فين الشرطة؟', 'fēn asy-syurṭah?'],
  ]),
];

/** Kalimat yang sering diucapkan petugas & pedagang (logat Saudi). */
export const HEARD: HeardPhrase[] = [
  { ar: 'طريق! طريق يا حاج', lat: 'ṭarīq! ṭarīq yā hājj', mean: { id: 'Minggir, beri jalan!', en: 'Make way!' }, who: { id: 'Petugas / pendorong kursi roda', en: 'Staff / wheelchair pushers' } },
  { ar: 'يلّا يا حاج، امشِ', lat: 'yalla yā hājj, imsyi', mean: { id: 'Ayo, jalan terus', en: 'Come on, keep moving' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'كمّل على طول', lat: "kammil 'ala ṭūl", mean: { id: 'Terus maju, lurus', en: 'Keep going straight' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'ممنوع', lat: "mamnū'", mean: { id: 'Dilarang', en: 'Forbidden' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'ممنوع الجلوس هنا', lat: "mamnū' al-julūs hina", mean: { id: 'Dilarang duduk di sini', en: 'No sitting here' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'ممنوع التصوير', lat: "mamnū' at-tashwīr", mean: { id: 'Dilarang memotret', en: 'No photography' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'الحريم من هنا', lat: 'al-harīm min hina', mean: { id: 'Jamaah wanita lewat sini', en: 'Women this way' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'الرجال من هناك', lat: 'ar-rijāl min hināk', mean: { id: 'Jamaah laki-laki lewat sana', en: 'Men that way' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'مليان، ما فيه مكان', lat: 'malyān, mā fīh makān', mean: { id: 'Sudah penuh, tidak ada tempat', en: "It's full, no space" }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'مسكّر', lat: 'msakkar', mean: { id: 'Ditutup', en: 'Closed' }, who: { id: 'Petugas / toko', en: 'Staff / shops' } },
  { ar: 'ارجع ورا', lat: "irja' wara", mean: { id: 'Mundur / kembali', en: 'Go back' }, who: { id: 'Petugas (askar)', en: 'Guards (askar)' } },
  { ar: 'حجّي / حجّة', lat: 'hajji / hajjah', mean: { id: 'Sapaan untuk jamaah laki-laki / perempuan', en: 'Address for a male / female pilgrim' }, who: { id: 'Semua orang', en: 'Everyone' } },
  { ar: 'تفضّل', lat: 'tafadhdhal', mean: { id: 'Silakan', en: 'Please, go ahead' }, who: { id: 'Penjual / pelayan', en: 'Sellers / waiters' } },
  { ar: 'آمر؟', lat: 'āmur?', mean: { id: 'Ada yang bisa saya bantu?', en: 'How can I help?' }, who: { id: 'Penjual / pelayan', en: 'Sellers / waiters' } },
  { ar: 'إيش تبغى؟', lat: 'ēsy tabgha?', mean: { id: 'Mau apa?', en: 'What do you want?' }, who: { id: 'Penjual / pelayan', en: 'Sellers / waiters' } },
  { ar: 'كم تبغى؟', lat: 'kam tabgha?', mean: { id: 'Mau berapa (banyaknya)?', en: 'How many do you want?' }, who: { id: 'Penjual', en: 'Sellers' } },
  { ar: 'كل شي بعشرة', lat: "kull syī bi'asyarah", mean: { id: 'Semua sepuluh riyal', en: 'Everything ten riyals' }, who: { id: 'Penjual', en: 'Sellers' } },
  { ar: 'خلاص', lat: 'khalāsh', mean: { id: 'Sudah / selesai / sepakat', en: 'Done / deal' }, who: { id: 'Semua orang', en: 'Everyone' } },
  { ar: 'ما يصير', lat: 'mā yishīr', mean: { id: 'Tidak bisa', en: "Can't be done" }, who: { id: 'Penjual / petugas', en: 'Sellers / staff' } },
  { ar: 'معليش', lat: "ma'lēsy", mean: { id: 'Maaf / tidak apa-apa', en: 'Sorry / never mind' }, who: { id: 'Semua orang', en: 'Everyone' } },
];

const L = (who: 'me' | 'them', id: string, en: string, far: string, flat: string, aar: string, alat: string): DialogLine => ({
  who,
  mean: { id, en },
  fusha: { ar: far, lat: flat },
  amm: { ar: aar, lat: alat },
});

export const DIALOGS: Dialog[] = [
  {
    id: 'kurma',
    title: { id: 'Membeli kurma', en: 'Buying dates' },
    scene: { id: 'Di toko kurma dekat Masjid Nabawi', en: 'At a date shop near the Prophet’s Mosque' },
    them: { id: 'Penjual', en: 'Seller' },
    lines: [
      L('me', 'Assalamu‘alaikum', 'Peace be upon you', 'السَّلامُ عَلَيْكُم', "assalāmu 'alaikum", 'السلام عليكم', "salām 'alēkum"),
      L('them', 'Wa‘alaikumussalam, silakan Pak Haji', 'And upon you peace, come in', 'وَعَلَيْكُمُ السَّلام، تَفَضَّلْ يَا حَاجّ', "wa 'alaikumus salām, tafadhdhal yā hājj", 'وعليكم السلام، حيّاك يا حاج', "wa 'alēkum as-salām, hayyāk yā hājj"),
      L('me', 'Sekilo ajwa berapa?', 'How much is a kilo of Ajwa?', 'بِكَمْ كِيلُو العَجْوَة؟', "bikam kīlul 'ajwah?", 'بكم كيلو العجوة؟', "bikam kīlu al-'ajwah?"),
      L('them', 'Sekilo delapan puluh riyal', 'Eighty riyals a kilo', 'الكِيلُو بِثَمَانِينَ رِيَالًا', 'al-kīlu bitsamānīna riyālan', 'الكيلو بثمانين', 'al-kīlu bitamānīn'),
      L('me', 'Mahal sekali, harga terakhir berapa?', "That's expensive, what's your best price?", 'هَذَا غَالٍ، مَا آخِرُ سِعْر؟', "hādzā ghālin, mā ākhiru si'r?", 'غالي مرة، كم آخر سعر؟', "ghāli marrah, kam ākhir si'r?"),
      L('them', 'Untuk Anda, tujuh puluh', 'For you, seventy', 'لَكَ بِسَبْعِين', "laka bisab'īn", 'عشانك بسبعين', "'asyānak bisab'īn"),
      L('me', 'Baik, saya ambil dua kilo', "OK, I'll take two kilos", 'حَسَنًا، سَآخُذُ كِيلُوَيْن', "hasanan, sa'ākhudzu kīluwain", 'طيب، بآخذ كيلوين', "ṭayyib, ba'ākhudz kīluwēn"),
      L('them', 'Silakan, seratus empat puluh riyal', "Here you are, a hundred and forty", 'تَفَضَّلْ، مِئَةٌ وَأَرْبَعُونَ رِيَالًا', "tafadhdhal, mi'atun wa arba'ūna riyālan", 'تفضّل، مية وأربعين', "tafadhdhal, miyah w arba'īn"),
      L('me', 'Bisa bayar pakai kartu?', 'Can I pay by card?', 'هَلْ أَسْتَطِيعُ الدَّفْعَ بِالبِطَاقَة؟', "hal astaṭī'ud daf'a bil-biṭāqah?", 'ينفع شبكة؟', "yinfa' syabakah?"),
      L('them', 'Bisa, silakan', 'Yes, go ahead', 'نَعَمْ، تَفَضَّل', "na'am, tafadhdhal", 'إيوه، تفضّل', 'aiwah, tafadhdhal'),
    ],
  },
  {
    id: 'taksi',
    title: { id: 'Naik taksi ke Haram', en: 'Taxi to the Haram' },
    scene: { id: 'Di depan hotel di Aziziyah, Makkah', en: 'Outside a hotel in Aziziyah, Makkah' },
    them: { id: 'Sopir', en: 'Driver' },
    lines: [
      L('me', 'Assalamu‘alaikum, ke Haram berapa?', 'Peace be upon you, how much to the Haram?', 'السَّلامُ عَلَيْكُم، كَمِ الأُجْرَةُ إِلَى الحَرَم؟', "assalāmu 'alaikum, kamil ujratu ilal haram?", 'السلام عليكم، بكم توديني الحرم؟', "salām 'alēkum, bikam twaddīni al-haram?"),
      L('them', 'Lima puluh riyal', 'Fifty riyals', 'خَمْسُونَ رِيَالًا', 'khamsūna riyālan', 'خمسين ريال', 'khamsīn riyāl'),
      L('me', 'Terlalu banyak. Tiga puluh?', 'Too much. Thirty?', 'هَذَا كَثِير، ثَلَاثُون؟', 'hādzā katsīr, tsalātsūn?', 'كثير، ثلاثين؟', 'katsīr, talātīn?'),
      L('them', 'Empat puluh, harga terakhir', 'Forty, final price', 'أَرْبَعُون، آخِرُ سِعْر', "arba'ūn, ākhiru si'r", 'أربعين، آخر كلام', "arba'īn, ākhir kalām"),
      L('me', 'Baik. Antar saya ke pintu King Abdulaziz', 'OK. Take me to King Abdulaziz Gate', 'حَسَنًا، أَوْصِلْنِي إِلَى بَابِ المَلِكِ عَبْدِ العَزِيز', "hasanan, aushilnī ilā bābil maliki 'abdil 'azīz", 'طيب، ودّيني باب الملك عبدالعزيز', "ṭayyib, waddīni bāb al-malik 'abdul'azīz"),
      L('me', 'Berhenti di sini, tolong', 'Stop here, please', 'قِفْ هُنَا مِنْ فَضْلِك', 'qif hunā min fadhlik', 'وقّف هنا لو سمحت', 'waqqif hina lau samaht'),
      L('me', 'Silakan, terima kasih', 'Here you are, thanks', 'تَفَضَّلْ، شُكْرًا', 'tafadhdhal, syukran', 'تفضّل، يعطيك العافية', "tafadhdhal, ya'ṭīk al-'āfiyah"),
      L('them', 'Sama-sama, semoga umrahnya diterima', "You're welcome, may your umrah be accepted", 'عَفْوًا، عُمْرَةٌ مَقْبُولَة', "'afwan, 'umratun maqbūlah", 'العفو، الله يتقبّل منك', "al-'afu, allāh yitqabbal minnak"),
    ],
  },
  {
    id: 'haram',
    title: { id: 'Bertanya di Masjidil Haram', en: 'Asking inside the Haram' },
    scene: { id: 'Bertanya kepada petugas di dalam masjid', en: 'Asking a staff member inside the mosque' },
    them: { id: 'Petugas', en: 'Staff' },
    lines: [
      L('me', 'Permisi, di mana toilet?', 'Excuse me, where are the toilets?', 'مِنْ فَضْلِك، أَيْنَ دَوْرَاتُ المِيَاه؟', 'min fadhlik, aina daurātul miyāh?', 'لو سمحت، فين دورات المياه؟', 'lau samaht, fēn daurāt al-miyāh?'),
      L('them', 'Turun ke lantai bawah, dekat pintu 79', 'Go down to the lower floor, near gate 79', 'اِنْزِلْ إِلَى الطَّابِقِ السُّفْلِيّ، عِنْدَ بَابِ ٧٩', "inzil ilaṭ ṭābiqis suflī, 'inda bābi tis'ah wa sab'īn", 'انزل تحت، عند باب ٧٩', "inzil taht, 'ind bāb tis'ah w sab'īn"),
      L('me', 'Kalau air zamzam di mana?', 'And where is the Zamzam water?', 'وَأَيْنَ مَاءُ زَمْزَم؟', "wa aina mā'u zamzam?", 'وزمزم فين؟', 'w zamzam fēn?'),
      L('them', 'Di sana, sebelah kanan Anda', 'Over there, on your right', 'هُنَاكَ، عَلَى يَمِينِك', "hunāka, 'alā yamīnik", 'هناك، على يمينك', "hināk, 'ala yamīnak"),
      L('me', 'Jazakallah khairan', 'May Allah reward you', 'جَزَاكَ اللهُ خَيْرًا', 'jazākallāhu khairan', 'جزاك الله خير', 'jazāk allāh khēr'),
      L('them', 'Begitu pula Anda', 'And you too', 'وَإِيَّاك', 'wa iyyāk', 'وإياك', 'wa iyyāk'),
    ],
  },
  {
    id: 'restoran',
    title: { id: 'Memesan makanan', en: 'Ordering food' },
    scene: { id: 'Di restoran mandi dekat hotel', en: 'At a mandi restaurant near the hotel' },
    them: { id: 'Pelayan', en: 'Waiter' },
    lines: [
      L('them', 'Halo, mau pesan apa?', 'Hello, what would you like?', 'أَهْلًا، مَاذَا تُرِيد؟', 'ahlan, mādzā turīd?', 'هلا، إيش تبغى؟', 'hala, ēsy tabgha?'),
      L('me', 'Satu mandi ayam dan dua teh', 'One chicken mandi and two teas', 'أُرِيدُ مَنْدِي دَجَاجٍ وَكُوبَيْ شَاي', 'urīdu mandī dajājin wa kūbai syāy', 'أبغى مندي دجاج وثنين شاهي', 'abgha mandi dajāj w tsnēn syāhi'),
      L('them', 'Makan di sini atau dibungkus?', 'Eat in or takeaway?', 'لِلأَكْلِ هُنَا أَمْ لِلأَخْذ؟', 'lil-akli hunā am lil-akhdz?', 'محلّي ولا سفري؟', 'mahalli walla safari?'),
      L('me', 'Dibungkus, tolong', 'Takeaway, please', 'لِلأَخْذِ مِنْ فَضْلِك', 'lil-akhdzi min fadhlik', 'سفري لو سمحت', 'safari lau samaht'),
      L('them', 'Mau pedas?', 'Spicy?', 'هَلْ تُرِيدُهُ حَارًّا؟', 'hal turīduhu hārran?', 'تبغاه حار؟', 'tabghāh hārr?'),
      L('me', 'Tidak, tanpa pedas', 'No, not spicy', 'لا، بِدُونِ حَارّ', 'lā, bidūni hārr', 'لا، بدون حار', 'lā, bidūn hārr'),
      L('me', 'Berapa semuanya?', 'How much altogether?', 'كَمِ الحِسَاب؟', 'kamil hisāb?', 'كم الحساب؟', 'kam al-hisāb?'),
      L('them', 'Tiga puluh lima riyal', 'Thirty-five riyals', 'خَمْسَةٌ وَثَلَاثُونَ رِيَالًا', 'khamsatun wa tsalātsūna riyālan', 'خمسة وثلاثين', "khamsah w talātīn"),
    ],
  },
  {
    id: 'hotel',
    title: { id: 'Check-in hotel', en: 'Hotel check-in' },
    scene: { id: 'Di meja resepsionis', en: 'At the reception desk' },
    them: { id: 'Resepsionis', en: 'Receptionist' },
    lines: [
      L('me', 'Assalamu‘alaikum, saya punya pesanan atas nama Ahmad', 'Hello, I have a booking under Ahmad', 'السَّلامُ عَلَيْكُم، لَدَيَّ حَجْزٌ بِاسْمِ أَحْمَد', "assalāmu 'alaikum, ladayya hajzun bismi ahmad", 'السلام عليكم، عندي حجز باسم أحمد', "salām 'alēkum, 'indi hajz bism ahmad"),
      L('them', 'Selamat datang. Paspornya, tolong', 'Welcome. Your passport, please', 'أَهْلًا، جَوَازُ السَّفَرِ مِنْ فَضْلِك', 'ahlan, jawāzus safari min fadhlik', 'هلا، الجواز لو سمحت', 'hala, al-jawāz lau samaht'),
      L('them', 'Kamar Anda 512, di lantai lima', 'Your room is 512, on the fifth floor', 'غُرْفَتُكَ رَقْمُ ٥١٢ فِي الطَّابِقِ الخَامِس', "ghurfatuka raqmu khamsumi'ah wa itsnā 'asyar fiṭ ṭābiqil khāmis", 'غرفتك ٥١٢ في الدور الخامس', "ghurfatak khamsumiyah w itnā'sy fid-dōr al-khāmis"),
      L('me', 'Sarapan jam berapa?', 'What time is breakfast?', 'مَتَى الفُطُور؟', 'matal fuṭūr?', 'الفطور متى؟', 'al-fuṭūr matā?'),
      L('them', 'Dari jam enam sampai jam sepuluh', 'From six to ten', 'مِنَ السَّادِسَةِ إِلَى العَاشِرَة', "minas sādisati ilal 'āsyirah", 'من ستة لين عشرة', "min sittah lēn 'asyarah"),
      L('me', 'AC di kamar tidak berfungsi', "The AC in the room isn't working", 'المُكَيِّفُ فِي الغُرْفَةِ لا يَعْمَل', "al-mukayyifu fil-ghurfati lā ya'mal", 'المكيف في الغرفة خربان', 'al-mukayyif fil-ghurfah kharbān'),
      L('them', 'Saya kirim teknisi sekarang', "I'll send a technician now", 'سَأُرْسِلُ الفَنِّيَّ الآن', "sa'ursilul fanniyyal ān", 'بأرسل لك الفني الحين', "ba'arsil lak al-fanni al-hīn"),
    ],
  },
  {
    id: 'apotek',
    title: { id: 'Di apotek', en: 'At the pharmacy' },
    scene: { id: 'Membeli obat sakit kepala', en: 'Buying headache medicine' },
    them: { id: 'Apoteker', en: 'Pharmacist' },
    lines: [
      L('them', 'Halo, ada yang bisa dibantu?', 'Hello, how can I help?', 'أَهْلًا، كَيْفَ أُسَاعِدُك؟', "ahlan, kaifa usā'iduk?", 'هلا، آمر؟', 'hala, āmur?'),
      L('me', 'Saya sakit kepala dan demam', 'I have a headache and a fever', 'عِنْدِي صُدَاعٌ وَحُمَّى', "'indī shudā'un wa hummā", 'عندي صداع وحرارة', "'indi shudā' w harārah"),
      L('them', 'Sejak kapan?', 'Since when?', 'مُنْذُ مَتَى؟', 'mundzu matā?', 'من متى؟', 'min matā?'),
      L('me', 'Sejak dua hari', 'For two days', 'مُنْذُ يَوْمَيْن', 'mundzu yaumain', 'من يومين', 'min yōmēn'),
      L('them', 'Ini obatnya, diminum setelah makan', 'Here is the medicine, take it after meals', 'هَذَا الدَّوَاءُ، بَعْدَ الأَكْل', "hādzad dawā'u, ba'dal akl", 'هذا الدوا، بعد الأكل', "hādza ad-dawa, ba'd al-akl"),
      L('me', 'Berapa?', 'How much?', 'بِكَم؟', 'bikam?', 'بكم؟', 'bikam?'),
      L('them', 'Lima belas riyal', 'Fifteen riyals', 'خَمْسَةَ عَشَرَ رِيَالًا', "khamsata 'asyara riyālan", 'خمستعش ريال', "khamsta'sy riyāl"),
    ],
  },
];

export const ALL_PHRASES: Phrase[] = CATEGORIES.flatMap((c) => c.phrases);
