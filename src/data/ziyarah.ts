/**
 * Tempat ziyarah penting di Makkah, Madinah & Thaif.
 *
 * Prinsip penyusunan:
 * - "Keutamaan" hanya diisi dengan dalil Al-Qur'an atau hadits yang dinilai shahih/hasan
 *   oleh para ulama hadits. Bila tidak ada dalil keutamaan khusus, ditulis terus terang
 *   (tempat bernilai sejarah, bukan tempat ibadah khusus).
 * - Teks Arab Al-Qur'an ditulis dengan rasm imla'i; rujukan surah:ayat disertakan.
 * - Nomor hadits mengikuti penomoran yang umum dipakai (Fu'ad 'Abdul Baqi untuk Muslim,
 *   Fath al-Bari untuk Bukhari).
 * - Koordinat adalah titik perkiraan untuk navigasi.
 */
import type { ZCity } from '../lib/zcity';

type Bi = { id: string; en: string };

export interface Dalil {
  arabic?: string;
  text: Bi;
  ref: string;
}

export interface Ziyarah {
  id: string;
  city: ZCity;
  name: Bi;
  arabic: string;
  coords: [number, number];
  /** Ringkasan satu kalimat. */
  summary: Bi;
  history: Bi[];
  /** Keutamaan berdalil. Kosong = tidak ada keutamaan khusus. */
  virtues: Dalil[];
  /** Penjelasan bila tidak ada keutamaan khusus. */
  noVirtueNote?: Bi;
  lessons: Bi[];
  /** Adab & peringatan (hal yang tidak ada tuntunannya). */
  adab: Bi[];
  /** Termasuk dalam area Masjidil Haram / Masjid Nabawi. */
  insideMosque?: boolean;
}

// ───────────────────────────── MADINAH ─────────────────────────────
const MADINAH: Ziyarah[] = [
  {
    id: 'masjid-nabawi',
    city: 'madinah',
    name: { id: 'Masjid Nabawi', en: 'The Prophet’s Mosque' },
    arabic: 'المسجد النبوي',
    coords: [24.4672, 39.6111],
    summary: { id: 'Masjid yang dibangun Rasulullah ﷺ sendiri setibanya beliau di Madinah.', en: 'The mosque the Prophet ﷺ himself built on arriving in Madinah.' },
    history: [
      {
        id: 'Dibangun pada tahun pertama Hijriah di atas tanah milik dua anak yatim, Sahl dan Suhail, yang dibeli Rasulullah ﷺ. Beliau ikut mengangkut batu bata bersama para sahabat (HR. Bukhari no. 3906).',
        en: 'Built in the first year after the Hijrah on land bought from two orphans, Sahl and Suhail. The Prophet ﷺ carried bricks alongside his Companions (Bukhari 3906).',
      },
      {
        id: 'Masjid ini menjadi pusat ibadah, ilmu, musyawarah, dan pemerintahan kaum muslimin. Bangunannya terus diperluas sejak masa Umar bin Al-Khaththab dan Utsman bin Affan hingga hari ini.',
        en: 'It was the centre of worship, learning, consultation and government. It has been expanded continuously since the times of Umar and Uthman until today.',
      },
    ],
    virtues: [
      {
        arabic: 'صَلَاةٌ فِي مَسْجِدِي هَذَا خَيْرٌ مِنْ أَلْفِ صَلَاةٍ فِيمَا سِوَاهُ إِلَّا الْمَسْجِدَ الْحَرَامَ',
        text: { id: '“Shalat di masjidku ini lebih baik daripada seribu shalat di masjid lainnya, kecuali Masjidil Haram.”', en: '“A prayer in this mosque of mine is better than a thousand prayers elsewhere, except al-Masjid al-Haram.”' },
        ref: 'HR. Bukhari no. 1190, Muslim no. 1394',
      },
      {
        arabic: 'لَا تُشَدُّ الرِّحَالُ إِلَّا إِلَى ثَلَاثَةِ مَسَاجِدَ: الْمَسْجِدِ الْحَرَامِ، وَمَسْجِدِ الرَّسُولِ ﷺ، وَمَسْجِدِ الْأَقْصَى',
        text: {
          id: '“Tidaklah ditekankan untuk bepergian (dalam rangka ibadah) kecuali ke tiga masjid: Masjidil Haram, Masjid Rasul ﷺ, dan Masjidil Aqsha.”',
          en: '“Do not set out on a journey (for worship) except to three mosques: al-Masjid al-Haram, the Mosque of the Messenger ﷺ and al-Masjid al-Aqsa.”',
        },
        ref: 'HR. Bukhari no. 1189, Muslim no. 1397',
      },
    ],
    lessons: [
      { id: 'Masjid adalah pusat kehidupan umat: tempat ibadah, belajar, dan mempererat persaudaraan.', en: 'The mosque is the heart of the community: worship, learning and brotherhood.' },
      { id: 'Teladan pemimpin yang ikut bekerja bersama rakyatnya, sebagaimana Nabi ﷺ mengangkat batu bata.', en: 'A leader works alongside his people, as the Prophet ﷺ carried bricks.' },
      { id: 'Niat utama perjalanan ke Madinah adalah shalat di masjid Nabi ﷺ; ziarah lain mengikutinya.', en: 'The primary intention of travelling to Madinah is to pray in the Prophet’s Mosque; other visits follow from it.' },
    ],
    adab: [
      { id: 'Masuk dengan kaki kanan dan membaca doa masuk masjid; perbanyak shalat, dzikir, dan membaca Al-Qur’an.', en: 'Enter with the right foot saying the dua for entering a mosque; increase prayer, dhikr and Quran recitation.' },
      { id: 'Tidak ada tuntunan mengusap tiang, dinding, atau pintu masjid untuk mencari berkah.', en: 'There is no basis for wiping pillars, walls or doors to seek blessing.' },
    ],
    insideMosque: true,
  },
  {
    id: 'raudhah',
    city: 'madinah',
    name: { id: 'Raudhah', en: 'Ar-Rawdah' },
    arabic: 'الروضة الشريفة',
    coords: [24.46733, 39.61145],
    summary: { id: 'Area antara rumah Nabi ﷺ dan mimbar beliau, ditandai karpet hijau.', en: 'The area between the Prophet’s ﷺ house and his pulpit, marked with green carpet.' },
    history: [
      {
        id: 'Raudhah terletak di bagian masjid lama, antara bekas rumah Nabi ﷺ (kini tempat makam beliau) dan mimbar. Saat ini kunjungan diatur dengan izin melalui aplikasi Nusuk.',
        en: 'Located in the original mosque between the Prophet’s ﷺ house (now his grave) and the pulpit. Visits are now arranged with a permit via the Nusuk app.',
      },
    ],
    virtues: [
      {
        arabic: 'مَا بَيْنَ بَيْتِي وَمِنْبَرِي رَوْضَةٌ مِنْ رِيَاضِ الْجَنَّةِ',
        text: { id: '“Di antara rumahku dan mimbarku adalah salah satu taman dari taman-taman surga.”', en: '“What is between my house and my pulpit is one of the gardens of Paradise.”' },
        ref: 'HR. Bukhari no. 1196, Muslim no. 1391',
      },
    ],
    lessons: [
      { id: 'Kesempatan memperbanyak shalat sunnah dan doa di tempat yang dimuliakan.', en: 'An opportunity for voluntary prayer and supplication in an honoured place.' },
      { id: 'Melatih kesabaran dan mendahulukan orang lain; jangan menyakiti jamaah demi berebut tempat.', en: 'Practise patience and consideration; never harm others to get a place.' },
    ],
    adab: [
      { id: 'Daftar izin lewat aplikasi Nusuk dan datang sesuai jadwal.', en: 'Book a permit via the Nusuk app and come on time.' },
      { id: 'Shalat secukupnya lalu beri kesempatan jamaah lain; tidak ada shalat atau doa khusus yang ditentukan di sana.', en: 'Pray briefly and make room for others; no specific prayer or dua is prescribed there.' },
    ],
    insideMosque: true,
  },
  {
    id: 'makam-nabi',
    city: 'madinah',
    name: { id: 'Makam Nabi ﷺ, Abu Bakar & Umar', en: 'Grave of the Prophet ﷺ, Abu Bakr & Umar' },
    arabic: 'الحجرة النبوية',
    coords: [24.46728, 39.61178],
    summary: { id: 'Rasulullah ﷺ dimakamkan di kamar Aisyah, diapit dua sahabat terdekat beliau.', en: 'The Prophet ﷺ is buried in Aisha’s room, beside his two closest Companions.' },
    history: [
      {
        id: 'Rasulullah ﷺ wafat pada Rabi’ul Awwal 11 H dan dimakamkan di tempat beliau wafat, yaitu kamar Aisyah. Abu Bakar Ash-Shiddiq dan Umar bin Al-Khaththab kemudian dimakamkan di sisi beliau.',
        en: 'The Prophet ﷺ passed away in Rabi’ al-Awwal 11 AH and was buried where he died, in Aisha’s room. Abu Bakr and Umar were later buried beside him.',
      },
    ],
    virtues: [
      {
        arabic: 'فَزُورُوا الْقُبُورَ فَإِنَّهَا تُذَكِّرُ الْمَوْتَ',
        text: { id: '“Berziarahlah kubur, karena ia mengingatkan kepada kematian.” (dalil umum disyariatkannya ziarah kubur bagi laki-laki)', en: '“Visit graves, for they remind you of death.” (general evidence for visiting graves, for men)' },
        ref: 'HR. Muslim no. 976',
      },
      {
        arabic: 'لَا تَجْعَلُوا قَبْرِي عِيدًا، وَصَلُّوا عَلَيَّ فَإِنَّ صَلَاتَكُمْ تَبْلُغُنِي حَيْثُ كُنْتُمْ',
        text: { id: '“Janganlah jadikan kuburku sebagai tempat perayaan, dan bershalawatlah kepadaku, karena shalawat kalian sampai kepadaku di mana pun kalian berada.”', en: '“Do not make my grave a place of festivity, and send blessings upon me, for your blessings reach me wherever you are.”' },
        ref: 'HR. Abu Dawud no. 2042 (shahih)',
      },
    ],
    lessons: [
      { id: 'Mengingat wafatnya Rasulullah ﷺ dan kewajiban kita mengikuti sunnah beliau.', en: 'Remember the Prophet’s ﷺ death and our duty to follow his Sunnah.' },
      { id: 'Keutamaan Abu Bakar dan Umar sebagai sahabat terdekat, di masa hidup maupun setelah wafat.', en: 'The rank of Abu Bakr and Umar as his closest companions, in life and death.' },
    ],
    adab: [
      { id: 'Ucapkan salam dengan suara pelan: “Assalamu ‘alaika ya Rasulallah”, lalu salam kepada Abu Bakar dan Umar. Ibnu Umar biasa melakukannya (diriwayatkan Malik dalam Al-Muwaththa’ dan Al-Baihaqi).', en: 'Give salam quietly: “Assalamu ‘alaika ya Rasulallah”, then to Abu Bakr and Umar, as Ibn Umar used to do (Malik, al-Muwatta’; al-Bayhaqi).' },
      { id: 'Berdoa kepada Allah dengan menghadap kiblat, bukan menghadap kubur, dan tidak meminta kepada penghuni kubur.', en: 'Supplicate to Allah facing the qiblah, not the grave, and do not ask anything of the deceased.' },
      { id: 'Jangan mengusap pagar atau dinding kamar makam. Hadits-hadits khusus tentang keutamaan menziarahi kubur Nabi ﷺ dinilai lemah oleh para ahli hadits; yang shahih adalah dalil umum ziarah kubur dan perintah bershalawat.', en: 'Do not wipe the grills or walls. Specific hadiths on the virtue of visiting the Prophet’s ﷺ grave are judged weak by hadith scholars; what is authentic is the general evidence for visiting graves and the command to send blessings.' },
      { id: 'Rasulullah ﷺ melaknat orang yang menjadikan kubur para nabi sebagai masjid (HR. Bukhari no. 1330, Muslim no. 529).', en: 'The Prophet ﷺ cursed those who took the graves of prophets as places of worship (Bukhari 1330, Muslim 529).' },
    ],
    insideMosque: true,
  },
  {
    id: 'masjid-quba',
    city: 'madinah',
    name: { id: 'Masjid Quba', en: 'Quba Mosque' },
    arabic: 'مسجد قباء',
    coords: [24.4393, 39.6173],
    summary: { id: 'Masjid pertama yang dibangun dalam Islam, didirikan di atas takwa.', en: 'The first mosque built in Islam, founded on piety.' },
    history: [
      {
        id: 'Dibangun Rasulullah ﷺ ketika singgah di Quba dalam perjalanan hijrah sebelum memasuki Madinah. Allah memujinya sebagai masjid yang didirikan atas dasar takwa.',
        en: 'Built by the Prophet ﷺ when he stopped at Quba on the Hijrah, before entering Madinah. Allah praised it as founded on piety.',
      },
    ],
    virtues: [
      {
        arabic: 'لَمَسْجِدٌ أُسِّسَ عَلَى التَّقْوَى مِنْ أَوَّلِ يَوْمٍ أَحَقُّ أَنْ تَقُومَ فِيهِ ۚ فِيهِ رِجَالٌ يُحِبُّونَ أَنْ يَتَطَهَّرُوا ۚ وَاللَّهُ يُحِبُّ الْمُطَّهِّرِينَ',
        text: { id: '“Sungguh, masjid yang didirikan atas dasar takwa sejak hari pertama lebih pantas engkau shalat di dalamnya. Di dalamnya ada orang-orang yang ingin membersihkan diri. Allah menyukai orang-orang yang bersih.”', en: '“A mosque founded on piety from the first day is more worthy for you to stand in. Within it are men who love to purify themselves, and Allah loves those who purify themselves.”' },
        ref: 'QS. At-Taubah: 108',
      },
      {
        arabic: 'مَنْ تَطَهَّرَ فِي بَيْتِهِ ثُمَّ أَتَى مَسْجِدَ قُبَاءٍ فَصَلَّى فِيهِ صَلَاةً كَانَ لَهُ كَأَجْرِ عُمْرَةٍ',
        text: { id: '“Barang siapa bersuci di rumahnya, lalu mendatangi Masjid Quba dan shalat di dalamnya, maka baginya pahala seperti umrah.”', en: '“Whoever purifies himself at home, then comes to Quba Mosque and prays in it, has a reward like that of an Umrah.”' },
        ref: 'HR. Ibnu Majah no. 1412, An-Nasa’i no. 699 (shahih)',
      },
      {
        text: { id: 'Rasulullah ﷺ mendatangi Masjid Quba setiap hari Sabtu, berjalan kaki atau berkendara, lalu shalat dua rakaat di sana.', en: 'The Prophet ﷺ used to visit Quba every Saturday, walking or riding, and pray two rak’ahs there.' },
        ref: 'HR. Bukhari no. 1193, Muslim no. 1399',
      },
    ],
    lessons: [
      { id: 'Bangunan pertama yang didirikan Nabi ﷺ dalam hijrah adalah masjid: ibadah adalah fondasi masyarakat.', en: 'The first thing the Prophet ﷺ built on the Hijrah was a mosque: worship is the foundation of society.' },
      { id: 'Kebersihan lahir dan batin dicintai Allah.', en: 'Allah loves outward and inward purity.' },
    ],
    adab: [
      { id: 'Sunnahnya berwudhu dari tempat tinggal lalu berangkat ke Quba dan shalat di sana.', en: 'The Sunnah is to perform wudu at home, then go to Quba and pray there.' },
    ],
  },
  {
    id: 'baqi',
    city: 'madinah',
    name: { id: 'Pemakaman Baqi’', en: 'Al-Baqi’ Cemetery' },
    arabic: 'بقيع الغرقد',
    coords: [24.4672, 39.6159],
    summary: { id: 'Pemakaman utama Madinah sejak masa Nabi ﷺ, tempat ribuan sahabat dimakamkan.', en: 'Madinah’s main cemetery since the Prophet’s ﷺ time, resting place of thousands of Companions.' },
    history: [
      {
        id: 'Di Baqi’ dimakamkan Utsman bin Affan, banyak istri Nabi ﷺ (Ummahatul Mukminin), putra beliau Ibrahim, putri-putri beliau, serta ribuan sahabat dan tabi’in.',
        en: 'Buried here are Uthman ibn Affan, many of the Prophet’s ﷺ wives, his son Ibrahim, his daughters, and thousands of Companions and Successors.',
      },
    ],
    virtues: [
      {
        arabic: 'السَّلَامُ عَلَيْكُمْ دَارَ قَوْمٍ مُؤْمِنِينَ، وَأَتَاكُمْ مَا تُوعَدُونَ غَدًا مُؤَجَّلُونَ، وَإِنَّا إِنْ شَاءَ اللَّهُ بِكُمْ لَاحِقُونَ، اللَّهُمَّ اغْفِرْ لِأَهْلِ بَقِيعِ الْغَرْقَدِ',
        text: {
          id: 'Rasulullah ﷺ keluar ke Baqi’ di akhir malam dan mendoakan penghuninya: “Semoga keselamatan atas kalian, wahai negeri kaum mukminin. Telah datang kepada kalian apa yang dijanjikan… Kami insya Allah akan menyusul kalian. Ya Allah, ampunilah penghuni Baqi’ Al-Gharqad.”',
          en: 'The Prophet ﷺ went out to al-Baqi’ late at night and prayed for its people: “Peace be upon you, abode of believing people… We shall, if Allah wills, join you. O Allah, forgive the people of Baqi’ al-Gharqad.”',
        },
        ref: 'HR. Muslim no. 974',
      },
    ],
    lessons: [
      { id: 'Ziarah kubur mengingatkan kematian dan akhirat, serta kesempatan mendoakan kaum muslimin.', en: 'Visiting graves reminds of death and the Hereafter, and is a chance to pray for the believers.' },
      { id: 'Mengenang pengorbanan para sahabat yang membela Islam.', en: 'Remember the sacrifices of the Companions for Islam.' },
    ],
    adab: [
      { id: 'Area makam dibuka untuk laki-laki pada waktu tertentu (umumnya setelah Subuh dan Ashar).', en: 'Open to men at set times (usually after Fajr and Asr).' },
      { id: 'Doakan penghuni kubur dengan doa di atas; tidak meminta kepada mereka, tidak mengambil tanah, dan tidak mengusap kubur.', en: 'Pray for the deceased with the dua above; do not ask of them, take soil, or wipe the graves.' },
    ],
  },
  {
    id: 'uhud',
    city: 'madinah',
    name: { id: 'Jabal Uhud & Makam Syuhada', en: 'Mount Uhud & Martyrs’ Cemetery' },
    arabic: 'جبل أحد ومقبرة الشهداء',
    coords: [24.5025, 39.6117],
    summary: { id: 'Lokasi Perang Uhud (3 H) dan makam 70 syuhada, termasuk Hamzah bin Abdul Muththalib.', en: 'Site of the Battle of Uhud (3 AH) and grave of 70 martyrs, including Hamzah.' },
    history: [
      {
        id: 'Pada Syawwal 3 H kaum muslimin menghadapi pasukan Quraisy di kaki Uhud. Pasukan pemanah yang ditempatkan Nabi ﷺ di bukit kecil (Jabal Ar-Rumah) meninggalkan posnya karena mengira perang telah usai, sehingga kaum muslimin terdesak. Sekitar 70 sahabat gugur, di antaranya Hamzah, paman Nabi ﷺ, dan Mush’ab bin Umair.',
        en: 'In Shawwal 3 AH the Muslims faced the Quraysh at the foot of Uhud. The archers the Prophet ﷺ posted on a small hill (Jabal ar-Rumah) left their post thinking the battle was won, and the Muslims were overwhelmed. About 70 Companions were martyred, including Hamzah and Mus’ab ibn Umair.',
      },
      {
        id: 'Kisahnya diabadikan dalam QS. Ali ‘Imran ayat 121–175.',
        en: 'The account is recorded in Al ‘Imran 3:121–175.',
      },
    ],
    virtues: [
      {
        arabic: 'هَذَا جَبَلٌ يُحِبُّنَا وَنُحِبُّهُ',
        text: { id: 'Rasulullah ﷺ bersabda tentang Uhud: “Ini adalah gunung yang mencintai kami dan kami pun mencintainya.”', en: 'The Prophet ﷺ said of Uhud: “This is a mountain that loves us and we love it.”' },
        ref: 'HR. Bukhari no. 4084, Muslim no. 1365',
      },
      {
        text: { id: 'Delapan tahun setelah perang, Rasulullah ﷺ mendatangi para syuhada Uhud dan mendoakan mereka, seperti orang yang berpamitan kepada yang hidup dan yang mati.', en: 'Eight years after the battle the Prophet ﷺ went to the martyrs of Uhud and prayed for them, like one bidding farewell to the living and the dead.' },
        ref: 'HR. Bukhari no. 4042',
      },
    ],
    lessons: [
      { id: 'Akibat menyelisihi perintah Rasul ﷺ: kemenangan berbalik karena sebagian pasukan tergiur harta rampasan (QS. Ali ‘Imran: 152).', en: 'The consequence of disobeying the Messenger ﷺ: victory turned because some were drawn to the spoils (3:152).' },
      { id: 'Kekalahan dan musibah adalah ujian untuk membedakan orang beriman (QS. Ali ‘Imran: 140–142).', en: 'Defeat and hardship are tests that distinguish the believers (3:140–142).' },
      { id: 'Keteguhan Nabi ﷺ dan para sahabat yang tetap bertahan meski terluka.', en: 'The steadfastness of the Prophet ﷺ and the Companions despite their wounds.' },
    ],
    adab: [
      { id: 'Ucapkan salam dan doakan para syuhada dari luar pagar makam.', en: 'Give salam and pray for the martyrs from outside the cemetery fence.' },
      { id: 'Tidak ada tuntunan mengambil batu atau tanah Uhud, atau menulis nama di bukit pemanah.', en: 'There is no basis for taking stones or soil, or writing names on the archers’ hill.' },
    ],
  },
  {
    id: 'qiblatain',
    city: 'madinah',
    name: { id: 'Masjid Qiblatain', en: 'Masjid al-Qiblatayn' },
    arabic: 'مسجد القبلتين',
    coords: [24.4842, 39.579],
    summary: { id: 'Masjid yang dikaitkan dengan peristiwa perpindahan kiblat dari Baitul Maqdis ke Ka’bah.', en: 'The mosque associated with the change of qiblah from Jerusalem to the Ka’bah.' },
    history: [
      {
        id: 'Sekitar 16–17 bulan setelah hijrah, Allah memerintahkan perpindahan kiblat ke Ka’bah. Dalam hadits shahih disebutkan seorang sahabat yang telah shalat bersama Nabi ﷺ melewati sebuah masjid yang jamaahnya sedang ruku’ menghadap Baitul Maqdis, lalu mengabarkan perpindahan itu, dan mereka pun berputar menghadap Ka’bah dalam shalatnya (HR. Bukhari no. 40). Para sejarawan Madinah menyebut masjid Bani Salimah ini sebagai Masjid Qiblatain.',
        en: 'About 16–17 months after the Hijrah, Allah ordered the qiblah changed to the Ka’bah. An authentic hadith tells of a Companion who had prayed with the Prophet ﷺ passing a mosque whose congregation were bowing towards Jerusalem; he informed them and they turned towards the Ka’bah mid-prayer (Bukhari 40). Madinah historians identify this mosque of Banu Salimah as Masjid al-Qiblatayn.',
      },
    ],
    virtues: [
      {
        arabic: 'قَدْ نَرَى تَقَلُّبَ وَجْهِكَ فِي السَّمَاءِ ۖ فَلَنُوَلِّيَنَّكَ قِبْلَةً تَرْضَاهَا ۚ فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ',
        text: { id: '“Sungguh Kami melihat wajahmu sering menengadah ke langit, maka akan Kami palingkan engkau ke kiblat yang engkau sukai. Hadapkanlah wajahmu ke arah Masjidil Haram.” (tentang peristiwa perpindahan kiblat, bukan keutamaan tempat)', en: '“We have seen the turning of your face towards the heaven, so We will turn you to a qiblah you will be pleased with. Turn your face towards al-Masjid al-Haram.” (about the event, not a virtue of the place)' },
        ref: 'QS. Al-Baqarah: 144',
      },
    ],
    noVirtueNote: {
      id: 'Tidak ada dalil keutamaan khusus shalat di masjid ini; hukumnya seperti masjid lain. Nilainya adalah pelajaran sejarah.',
      en: 'There is no specific virtue for praying here; it is like any other mosque. Its value is historical.',
    },
    lessons: [
      { id: 'Ketaatan para sahabat yang segera: mereka berputar arah di tengah shalat begitu kabar perintah Allah sampai.', en: 'The Companions’ immediate obedience: they turned mid-prayer as soon as Allah’s command reached them.' },
      { id: 'Perpindahan kiblat menjadi ujian untuk membedakan yang mengikuti Rasul ﷺ (QS. Al-Baqarah: 143).', en: 'The change of qiblah was a test of who follows the Messenger ﷺ (2:143).' },
    ],
    adab: [{ id: 'Boleh shalat tahiyatul masjid seperti di masjid lainnya.', en: 'Pray tahiyyat al-masjid as in any mosque.' }],
  },
  {
    id: 'khandaq',
    city: 'madinah',
    name: { id: 'Lokasi Perang Khandaq', en: 'Site of the Battle of the Trench' },
    arabic: 'موقع غزوة الخندق',
    coords: [24.4806, 39.5988],
    summary: { id: 'Area di kaki Jabal Sal’, tempat parit pertahanan Madinah pada Perang Ahzab (5 H).', en: 'Area at the foot of Mount Sal’, where the defensive trench was dug in the Battle of the Confederates (5 AH).' },
    history: [
      {
        id: 'Pada tahun 5 H pasukan gabungan (Ahzab) mengepung Madinah. Atas usulan Salman Al-Farisi, kaum muslimin menggali parit di sisi utara kota. Nabi ﷺ ikut menggali dan mengangkut tanah sambil bersenandung bersama para sahabat (HR. Bukhari no. 4098, Muslim no. 1804). Pengepungan berakhir setelah Allah mengirimkan angin dan bala tentara yang tidak terlihat.',
        en: 'In 5 AH the Confederates besieged Madinah. On Salman al-Farisi’s advice the Muslims dug a trench on the north side. The Prophet ﷺ dug and carried soil, chanting with his Companions (Bukhari 4098, Muslim 1804). The siege ended when Allah sent a wind and unseen forces.',
      },
    ],
    virtues: [
      {
        arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا نِعْمَةَ اللَّهِ عَلَيْكُمْ إِذْ جَاءَتْكُمْ جُنُودٌ فَأَرْسَلْنَا عَلَيْهِمْ رِيحًا وَجُنُودًا لَمْ تَرَوْهَا',
        text: { id: '“Wahai orang-orang yang beriman, ingatlah nikmat Allah kepadamu ketika bala tentara datang kepadamu, lalu Kami kirimkan kepada mereka angin topan dan bala tentara yang tidak dapat kamu lihat.” (tentang peristiwa, bukan keutamaan tempat)', en: '“O believers, remember Allah’s favour upon you when armies came against you and We sent against them a wind and forces you did not see.” (about the event, not a virtue of the place)' },
        ref: 'QS. Al-Ahzab: 9',
      },
    ],
    noVirtueNote: {
      id: 'Masjid-masjid kecil di area ini (dikenal sebagai “Masjid Tujuh”) tidak memiliki dalil keutamaan khusus. Kunjungi sebagai tempat sejarah.',
      en: 'The small mosques here (the so-called “Seven Mosques”) have no specific virtue. Visit as a historical site.',
    },
    lessons: [
      { id: 'Musyawarah dan menerima ide yang baik dari siapa pun, sebagaimana usulan Salman.', en: 'Consultation and accepting good ideas from anyone, as with Salman’s proposal.' },
      { id: 'Pertolongan Allah datang setelah usaha maksimal, kesabaran, dan doa.', en: 'Allah’s help comes after full effort, patience and prayer.' },
    ],
    adab: [{ id: 'Tidak ada shalat atau doa khusus yang disyariatkan di masjid-masjid area ini.', en: 'No specific prayer or dua is prescribed at the mosques here.' }],
  },
  {
    id: 'dzulhulaifah',
    city: 'madinah',
    name: { id: 'Dzulhulaifah (Bir Ali) – Wadi ‘Aqiq', en: 'Dhul-Hulayfah (Abyar Ali) – Wadi al-‘Aqiq' },
    arabic: 'ذو الحليفة – وادي العقيق',
    coords: [24.4136, 39.5436],
    summary: { id: 'Miqat penduduk Madinah, terletak di lembah ‘Aqiq yang diberkahi.', en: 'The miqat of Madinah, in the blessed valley of al-‘Aqiq.' },
    history: [
      {
        id: 'Rasulullah ﷺ menetapkan Dzulhulaifah sebagai miqat penduduk Madinah (HR. Bukhari no. 1524, Muslim no. 1181). Beliau berihram dari sini pada haji wada’. Masjid di lokasi ini kini dikenal sebagai Masjid Miqat atau Bir Ali.',
        en: 'The Prophet ﷺ set Dhul-Hulayfah as the miqat for Madinah (Bukhari 1524, Muslim 1181) and entered ihram here for the Farewell Hajj. The mosque here is known as Masjid al-Miqat or Abyar Ali.',
      },
    ],
    virtues: [
      {
        arabic: 'أَتَانِي اللَّيْلَةَ آتٍ مِنْ رَبِّي فَقَالَ: صَلِّ فِي هَذَا الْوَادِي الْمُبَارَكِ',
        text: { id: 'Rasulullah ﷺ bersabda ketika di Wadi ‘Aqiq: “Tadi malam datang kepadaku utusan dari Rabbku dan berkata: Shalatlah di lembah yang diberkahi ini.”', en: 'At Wadi al-‘Aqiq the Prophet ﷺ said: “Tonight a messenger from my Lord came to me and said: Pray in this blessed valley.”' },
        ref: 'HR. Bukhari no. 1534',
      },
    ],
    lessons: [
      { id: 'Ibadah haji dan umrah dimulai dengan niat dan batas yang ditentukan syariat.', en: 'Hajj and Umrah begin with intention at the limits set by the Shari’ah.' },
    ],
    adab: [
      { id: 'Jamaah dari Madinah wajib berihram sebelum melewati miqat ini. Tidak ada shalat khusus ihram; dianjurkan berihram setelah shalat fardhu bila bertepatan.', en: 'Pilgrims from Madinah must enter ihram before passing this miqat. There is no specific ihram prayer; it is recommended to enter ihram after an obligatory prayer if it coincides.' },
    ],
  },
];

// ───────────────────────────── MAKKAH ─────────────────────────────
const MAKKAH: Ziyarah[] = [
  {
    id: 'kabah',
    city: 'makkah',
    name: { id: 'Ka’bah & Masjidil Haram', en: 'The Ka’bah & al-Masjid al-Haram' },
    arabic: 'الكعبة المشرفة والمسجد الحرام',
    coords: [21.4225, 39.8262],
    summary: { id: 'Rumah ibadah pertama di bumi dan kiblat seluruh kaum muslimin.', en: 'The first house of worship on earth and the qiblah of all Muslims.' },
    history: [
      {
        id: 'Nabi Ibrahim dan putranya Ismail ‘alaihimassalam meninggikan fondasi Ka’bah atas perintah Allah sambil berdoa agar amal mereka diterima (QS. Al-Baqarah: 127). Rasulullah ﷺ membersihkan Ka’bah dari berhala pada Fathu Makkah tahun 8 H.',
        en: 'Ibrahim and Isma’il raised the foundations of the Ka’bah by Allah’s command, praying for acceptance (2:127). The Prophet ﷺ cleansed it of idols at the Conquest of Makkah in 8 AH.',
      },
      {
        id: 'Di sudutnya terdapat Hajar Aswad dan Rukun Yamani, yang disentuh Nabi ﷺ saat thawaf.',
        en: 'Its corners include the Black Stone and the Yemeni Corner, which the Prophet ﷺ touched during tawaf.',
      },
    ],
    virtues: [
      {
        arabic: 'إِنَّ أَوَّلَ بَيْتٍ وُضِعَ لِلنَّاسِ لَلَّذِي بِبَكَّةَ مُبَارَكًا وَهُدًى لِلْعَالَمِينَ',
        text: { id: '“Sesungguhnya rumah pertama yang dibangun untuk manusia adalah yang di Bakkah (Makkah), yang diberkahi dan menjadi petunjuk bagi seluruh alam.”', en: '“The first house established for mankind was that at Bakkah, blessed and a guidance for the worlds.”' },
        ref: 'QS. Ali ‘Imran: 96',
      },
      {
        arabic: 'صَلَاةٌ فِي الْمَسْجِدِ الْحَرَامِ أَفْضَلُ مِنْ مِائَةِ أَلْفِ صَلَاةٍ فِيمَا سِوَاهُ',
        text: { id: '“Shalat di Masjidil Haram lebih utama daripada seratus ribu shalat di masjid lainnya.”', en: '“A prayer in al-Masjid al-Haram is better than a hundred thousand prayers elsewhere.”' },
        ref: 'HR. Ibnu Majah no. 1406, Ahmad (shahih)',
      },
      {
        arabic: 'إِنِّي أَعْلَمُ أَنَّكَ حَجَرٌ لَا تَضُرُّ وَلَا تَنْفَعُ، وَلَوْلَا أَنِّي رَأَيْتُ النَّبِيَّ ﷺ يُقَبِّلُكَ مَا قَبَّلْتُكَ',
        text: { id: 'Umar bin Al-Khaththab berkata kepada Hajar Aswad: “Aku tahu engkau hanyalah batu yang tidak memberi mudarat dan manfaat. Seandainya aku tidak melihat Nabi ﷺ menciummu, aku tidak akan menciummu.”', en: 'Umar said to the Black Stone: “I know you are a stone that neither harms nor benefits. Had I not seen the Prophet ﷺ kiss you, I would not kiss you.”' },
        ref: 'HR. Bukhari no. 1597, Muslim no. 1270',
      },
    ],
    lessons: [
      { id: 'Tauhid dan ittiba’: kita memuliakan Ka’bah dan Hajar Aswad karena perintah Allah dan contoh Rasul ﷺ, bukan karena bendanya.', en: 'Tawhid and following the Sunnah: we honour the Ka’bah and Black Stone because of Allah’s command and the Prophet’s ﷺ example, not the objects themselves.' },
      { id: 'Doa Ibrahim dan Ismail mengajarkan berharap amal diterima, bukan merasa cukup dengan amal.', en: 'Ibrahim and Isma’il’s prayer teaches us to hope for acceptance rather than rely on our deeds.' },
    ],
    adab: [
      { id: 'Menyentuh/mencium Hajar Aswad sunnah bila mudah; bila padat, cukup berisyarat dengan tangan kanan sambil bertakbir. Jangan menyakiti orang lain.', en: 'Touching/kissing the Black Stone is Sunnah if easy; when crowded, simply point with the right hand and say takbir. Never harm others.' },
      { id: 'Tidak ada tuntunan mengusap kiswah, dinding, atau pintu Ka’bah untuk mencari berkah, kecuali multazam yang diamalkan sebagian sahabat.', en: 'There is no basis for wiping the kiswah, walls or door for blessing, apart from the multazam practised by some Companions.' },
    ],
    insideMosque: true,
  },
  {
    id: 'maqam-ibrahim',
    city: 'makkah',
    name: { id: 'Maqam Ibrahim', en: 'Maqam Ibrahim' },
    arabic: 'مقام إبراهيم',
    coords: [21.42262, 39.82632],
    summary: { id: 'Batu pijakan Nabi Ibrahim ketika membangun Ka’bah, dengan bekas telapak kaki beliau.', en: 'The stone Ibrahim stood on while building the Ka’bah, bearing his footprints.' },
    history: [
      {
        id: 'Batu ini berada di dekat Ka’bah dalam kubah kaca keemasan. Para ulama tafsir menyebutnya batu tempat Nabi Ibrahim berdiri ketika meninggikan bangunan Ka’bah.',
        en: 'It stands near the Ka’bah in a golden glass enclosure. Exegetes describe it as the stone Ibrahim stood on while raising the Ka’bah.',
      },
    ],
    virtues: [
      {
        arabic: 'وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى',
        text: { id: '“Dan jadikanlah sebagian Maqam Ibrahim sebagai tempat shalat.”', en: '“And take the station of Ibrahim as a place of prayer.”' },
        ref: 'QS. Al-Baqarah: 125',
      },
      {
        arabic: 'فِيهِ آيَاتٌ بَيِّنَاتٌ مَقَامُ إِبْرَاهِيمَ',
        text: { id: '“Di sana terdapat tanda-tanda yang jelas, (di antaranya) Maqam Ibrahim.”', en: '“In it are clear signs, such as the station of Ibrahim.”' },
        ref: 'QS. Ali ‘Imran: 97',
      },
      {
        text: { id: 'Setelah thawaf, Rasulullah ﷺ shalat dua rakaat di belakang Maqam Ibrahim sambil membaca ayat di atas.', en: 'After tawaf the Prophet ﷺ prayed two rak’ahs behind Maqam Ibrahim, reciting the verse above.' },
        ref: 'HR. Muslim no. 1218 (hadits Jabir)',
      },
    ],
    lessons: [
      { id: 'Jejak amal shalih para nabi diabadikan Allah sebagai tanda; kita mengikuti amalnya, bukan mengagungkan bendanya.', en: 'Allah preserved the traces of the prophets’ deeds as signs; we follow their deeds rather than venerate objects.' },
    ],
    adab: [
      { id: 'Shalat dua rakaat setelah thawaf di belakang Maqam bila memungkinkan; bila padat, di mana saja di masjid sudah mencukupi.', en: 'Pray two rak’ahs after tawaf behind the Maqam if possible; if crowded, anywhere in the mosque suffices.' },
      { id: 'Tidak ada tuntunan mengusap kaca atau bingkai Maqam.', en: 'There is no basis for wiping its glass or frame.' },
    ],
    insideMosque: true,
  },
  {
    id: 'zamzam',
    city: 'makkah',
    name: { id: 'Sumur Zamzam', en: 'The Well of Zamzam' },
    arabic: 'بئر زمزم',
    coords: [21.42245, 39.82655],
    summary: { id: 'Mata air yang Allah pancarkan untuk Hajar dan Ismail, mengalir hingga hari ini.', en: 'The spring Allah brought forth for Hajar and Isma’il, flowing to this day.' },
    history: [
      {
        id: 'Ketika Ibrahim meninggalkan Hajar dan bayi Ismail di lembah tandus atas perintah Allah, Hajar berlari tujuh kali antara Shafa dan Marwah mencari air. Lalu malaikat Jibril menggali tanah hingga memancar air Zamzam (HR. Bukhari no. 3364). Sumurnya kini berada di bawah area thawaf; airnya tersedia di seluruh masjid.',
        en: 'When Ibrahim left Hajar and baby Isma’il in the barren valley by Allah’s command, Hajar ran seven times between Safa and Marwah seeking water, then Jibril struck the ground and Zamzam gushed forth (Bukhari 3364). The well is now beneath the tawaf area; its water is available throughout the mosque.',
      },
    ],
    virtues: [
      {
        arabic: 'إِنَّهَا مُبَارَكَةٌ، إِنَّهَا طَعَامُ طُعْمٍ',
        text: { id: '“Sesungguhnya ia (air Zamzam) diberkahi; ia adalah makanan yang mengenyangkan.”', en: '“It is blessed; it is food that satisfies.”' },
        ref: 'HR. Muslim no. 2473',
      },
      {
        arabic: 'مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ',
        text: { id: '“Air Zamzam sesuai dengan niat orang yang meminumnya.”', en: '“The water of Zamzam is for whatever it is drunk for.”' },
        ref: 'HR. Ibnu Majah no. 3062, Ahmad (dinilai shahih/hasan)',
      },
    ],
    lessons: [
      { id: 'Tawakal Hajar: “Jika demikian (perintah Allah), Dia tidak akan menelantarkan kami.” (HR. Bukhari no. 3364)', en: 'Hajar’s trust: “Then He will not abandon us.” (Bukhari 3364)' },
      { id: 'Pertolongan Allah datang setelah usaha sungguh-sungguh.', en: 'Allah’s help comes after sincere effort.' },
    ],
    adab: [{ id: 'Minum dengan niat yang baik dan berdoa; boleh membawa pulang secukupnya sesuai aturan maskapai.', en: 'Drink with good intention and make dua; you may take some home within airline rules.' }],
    insideMosque: true,
  },
  {
    id: 'shafa-marwah',
    city: 'makkah',
    name: { id: 'Bukit Shafa & Marwah', en: 'Safa & Marwah' },
    arabic: 'الصفا والمروة',
    coords: [21.4232, 39.8274],
    summary: { id: 'Dua bukit tempat sa’i, mengenang perjuangan Hajar mencari air.', en: 'The two hills of sa’i, recalling Hajar’s search for water.' },
    history: [
      {
        id: 'Hajar berlari-lari kecil antara dua bukit ini tujuh kali mencari air untuk Ismail. Allah menjadikan perjalanannya bagian dari syiar haji dan umrah (HR. Bukhari no. 3364). Kini keduanya berada di dalam bangunan Mas’a yang terhubung dengan Masjidil Haram.',
        en: 'Hajar ran between these hills seven times seeking water for Isma’il, and Allah made her journey a rite of Hajj and Umrah (Bukhari 3364). Both are now enclosed in the Mas’a building joined to the mosque.',
      },
    ],
    virtues: [
      {
        arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ',
        text: { id: '“Sesungguhnya Shafa dan Marwah adalah sebagian dari syiar-syiar Allah.”', en: '“Indeed, Safa and Marwah are among the symbols of Allah.”' },
        ref: 'QS. Al-Baqarah: 158',
      },
    ],
    lessons: [
      { id: 'Allah memuliakan usaha seorang ibu yang bertawakal hingga diabadikan dalam ibadah seluruh umat.', en: 'Allah honoured a trusting mother’s effort by making it a rite for the whole Ummah.' },
    ],
    adab: [{ id: 'Sa’i dimulai dari Shafa dan berakhir di Marwah, tujuh kali; laki-laki berlari kecil di antara dua lampu hijau.', en: 'Sa’i starts at Safa and ends at Marwah, seven times; men jog between the green lights.' }],
    insideMosque: true,
  },
  {
    id: 'hira',
    city: 'makkah',
    name: { id: 'Jabal Nur & Gua Hira', en: 'Jabal an-Nur & the Cave of Hira' },
    arabic: 'جبل النور وغار حراء',
    coords: [21.4576, 39.8592],
    summary: { id: 'Tempat turunnya wahyu pertama kepada Rasulullah ﷺ.', en: 'Where the first revelation came to the Prophet ﷺ.' },
    history: [
      {
        id: 'Sebelum diangkat menjadi nabi, Rasulullah ﷺ biasa menyendiri dan beribadah di Gua Hira. Di sanalah Jibril datang membawa wahyu pertama, awal Surah Al-‘Alaq (HR. Bukhari no. 3, Muslim no. 160).',
        en: 'Before prophethood the Prophet ﷺ used to seclude himself in worship in the Cave of Hira, where Jibril brought the first revelation, the opening of Surah al-‘Alaq (Bukhari 3, Muslim 160).',
      },
    ],
    virtues: [
      {
        arabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',
        text: { id: '“Bacalah dengan (menyebut) nama Tuhanmu yang menciptakan.” (wahyu pertama; tentang peristiwa, bukan keutamaan tempat)', en: '“Read in the name of your Lord who created.” (the first revelation; about the event, not a virtue of the place)' },
        ref: 'QS. Al-‘Alaq: 1',
      },
    ],
    noVirtueNote: {
      id: 'Setelah menjadi nabi, Rasulullah ﷺ dan para sahabat tidak pernah kembali ke Gua Hira untuk beribadah. Mendakinya bukan bagian dari ibadah haji/umrah dan tidak berpahala khusus.',
      en: 'After prophethood, the Prophet ﷺ and his Companions never returned to Hira for worship. Climbing it is not part of Hajj/Umrah and carries no special reward.',
    },
    lessons: [
      { id: 'Wahyu pertama adalah perintah membaca: Islam dibangun di atas ilmu.', en: 'The first revelation was a command to read: Islam is built on knowledge.' },
      { id: 'Dukungan Khadijah yang menenangkan Rasulullah ﷺ adalah teladan pasangan yang shalih.', en: 'Khadijah’s comforting support is a model of a righteous spouse.' },
    ],
    adab: [
      { id: 'Pendakian curam (±600 m); hindari siang hari panas dan jaga kesehatan.', en: 'A steep climb (±600 m); avoid hot midday and look after your health.' },
      { id: 'Tidak ada tuntunan shalat, berdoa khusus, atau mengambil batu di gua ini.', en: 'There is no basis for special prayer, dua or taking stones in the cave.' },
    ],
  },
  {
    id: 'tsur',
    city: 'makkah',
    name: { id: 'Jabal Tsur & Gua Tsur', en: 'Mount Thawr & the Cave of Thawr' },
    arabic: 'جبل ثور وغار ثور',
    coords: [21.3772, 39.8497],
    summary: { id: 'Tempat Rasulullah ﷺ dan Abu Bakar bersembunyi tiga malam di awal hijrah.', en: 'Where the Prophet ﷺ and Abu Bakr hid for three nights at the start of the Hijrah.' },
    history: [
      {
        id: 'Ketika kaum Quraisy berencana membunuh Rasulullah ﷺ, beliau berhijrah bersama Abu Bakar dan bersembunyi di Gua Tsur. Para pengejar sampai di mulut gua, namun Allah melindungi keduanya.',
        en: 'When the Quraysh plotted to kill the Prophet ﷺ, he emigrated with Abu Bakr and hid in the Cave of Thawr. The pursuers reached the cave’s mouth, but Allah protected them.',
      },
    ],
    virtues: [
      {
        arabic: 'إِذْ يَقُولُ لِصَاحِبِهِ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا',
        text: { id: '“…ketika dia berkata kepada sahabatnya: Jangan bersedih, sesungguhnya Allah bersama kita.” (tentang peristiwa, bukan keutamaan tempat)', en: '“…when he said to his companion: Do not grieve, Allah is with us.” (about the event, not a virtue of the place)' },
        ref: 'QS. At-Taubah: 40',
      },
      {
        arabic: 'مَا ظَنُّكَ يَا أَبَا بَكْرٍ بِاثْنَيْنِ اللَّهُ ثَالِثُهُمَا',
        text: { id: 'Abu Bakar berkata: “Seandainya salah seorang dari mereka melihat ke bawah kakinya, niscaya ia melihat kita.” Nabi ﷺ menjawab: “Apa dugaanmu, wahai Abu Bakar, terhadap dua orang yang Allah adalah yang ketiganya?”', en: 'Abu Bakr said: “If one of them looked beneath his feet he would see us.” The Prophet ﷺ replied: “What do you think, Abu Bakr, of two whose third is Allah?”' },
        ref: 'HR. Bukhari no. 3653, Muslim no. 2381',
      },
    ],
    noVirtueNote: {
      id: 'Tidak ada dalil keutamaan mendaki atau beribadah di Gua Tsur. Nilainya adalah pelajaran sejarah hijrah.',
      en: 'There is no virtue in climbing or worshipping at Thawr. Its value is the lesson of the Hijrah.',
    },
    lessons: [
      { id: 'Tawakal sempurna setelah mengambil sebab: Nabi ﷺ menyusun rencana hijrah dengan cermat, lalu bersandar kepada Allah.', en: 'Perfect reliance after taking means: the Prophet ﷺ planned carefully, then relied on Allah.' },
      { id: 'Keutamaan Abu Bakar sebagai sahabat yang menemani Nabi ﷺ di saat paling genting.', en: 'Abu Bakr’s virtue as the companion beside the Prophet ﷺ in the most critical moment.' },
    ],
    adab: [{ id: 'Pendakian berat (±750 m); tidak disyariatkan shalat atau doa khusus di gua.', en: 'A demanding climb (±750 m); no special prayer or dua is prescribed in the cave.' }],
  },
  {
    id: 'arafah',
    city: 'makkah',
    name: { id: 'Padang Arafah & Jabal Rahmah', en: 'Arafah & Jabal ar-Rahmah' },
    arabic: 'عرفات وجبل الرحمة',
    coords: [21.3549, 39.9841],
    summary: { id: 'Tempat wukuf, rukun haji yang paling agung, pada 9 Dzulhijjah.', en: 'The place of standing (wuquf), the greatest pillar of Hajj, on 9 Dhul-Hijjah.' },
    history: [
      {
        id: 'Pada haji wada’ (10 H), Rasulullah ﷺ singgah di Namirah, berkhutbah di lembah ‘Uranah, lalu wukuf di dekat batu-batu besar di kaki Jabal Rahmah hingga matahari terbenam (HR. Muslim no. 1218).',
        en: 'In the Farewell Hajj (10 AH) the Prophet ﷺ stopped at Namirah, gave his sermon in the valley of ‘Uranah, then stood near the large rocks at the foot of Jabal ar-Rahmah until sunset (Muslim 1218).',
      },
    ],
    virtues: [
      {
        arabic: 'الْحَجُّ عَرَفَةُ',
        text: { id: '“Haji adalah (wukuf di) Arafah.”', en: '“Hajj is Arafah.”' },
        ref: 'HR. At-Tirmidzi no. 889, Abu Dawud no. 1949, An-Nasa’i, Ibnu Majah (shahih)',
      },
      {
        arabic: 'وَقَفْتُ هَاهُنَا، وَعَرَفَةُ كُلُّهَا مَوْقِفٌ',
        text: { id: '“Aku wukuf di sini, dan seluruh Arafah adalah tempat wukuf.”', en: '“I stood here, and all of Arafah is a place of standing.”' },
        ref: 'HR. Muslim no. 1218',
      },
      {
        text: { id: 'Tidak ada hari yang Allah lebih banyak membebaskan hamba dari neraka daripada hari Arafah.', en: 'There is no day on which Allah frees more servants from the Fire than the day of Arafah.' },
        ref: 'HR. Muslim no. 1348',
      },
    ],
    lessons: [
      { id: 'Wukuf adalah momen doa dan taubat terbesar; perbanyak dzikir “Laa ilaaha illallah wahdahu laa syariika lah…”.', en: 'Wuquf is the greatest moment of supplication and repentance; increase the dhikr “La ilaha illallah wahdahu la sharika lah…”.' },
      { id: 'Kesetaraan manusia di hadapan Allah: semua berpakaian sama di satu padang.', en: 'Equality before Allah: all dressed alike on one plain.' },
    ],
    adab: [
      { id: 'Seluruh Arafah adalah tempat wukuf; tidak disyariatkan mendaki Jabal Rahmah atau shalat di atasnya, dan tidak ada keutamaan khusus mengusap tugunya.', en: 'All of Arafah is a place of standing; climbing Jabal ar-Rahmah or praying on it is not prescribed, and there is no virtue in wiping its pillar.' },
      { id: 'Pastikan berada di dalam batas Arafah (Masjid Namirah bagian depan berada di luar batas).', en: 'Make sure you are within Arafah’s boundary (the front part of Namirah Mosque lies outside it).' },
    ],
  },
  {
    id: 'muzdalifah',
    city: 'makkah',
    name: { id: 'Muzdalifah (Al-Masy’aril Haram)', en: 'Muzdalifah (al-Mash’ar al-Haram)' },
    arabic: 'مزدلفة – المشعر الحرام',
    coords: [21.3836, 39.9364],
    summary: { id: 'Tempat mabit jamaah haji pada malam 10 Dzulhijjah setelah dari Arafah.', en: 'Where pilgrims spend the night of 10 Dhul-Hijjah after Arafah.' },
    history: [
      {
        id: 'Rasulullah ﷺ bermalam di Muzdalifah, shalat Subuh di awal waktu, lalu berdoa dan berdzikir di Al-Masy’aril Haram hingga langit sangat terang sebelum matahari terbit, kemudian bertolak ke Mina (HR. Muslim no. 1218).',
        en: 'The Prophet ﷺ spent the night at Muzdalifah, prayed Fajr early, then supplicated and remembered Allah at al-Mash’ar al-Haram until it was very bright, leaving for Mina before sunrise (Muslim 1218).',
      },
    ],
    virtues: [
      {
        arabic: 'فَإِذَا أَفَضْتُمْ مِنْ عَرَفَاتٍ فَاذْكُرُوا اللَّهَ عِنْدَ الْمَشْعَرِ الْحَرَامِ',
        text: { id: '“Maka apabila kamu bertolak dari Arafah, berdzikirlah kepada Allah di Masy’aril Haram.”', en: '“When you depart from Arafat, remember Allah at al-Mash’ar al-Haram.”' },
        ref: 'QS. Al-Baqarah: 198',
      },
    ],
    lessons: [{ id: 'Setelah puncak ibadah, tetap berdzikir dan bersyukur, bukan lalai.', en: 'After the peak of worship, keep remembering Allah and giving thanks.' }],
    adab: [{ id: 'Kerikil jumrah boleh diambil dari mana saja, tidak harus dari Muzdalifah.', en: 'Pebbles for stoning may be picked up anywhere; they need not come from Muzdalifah.' }],
  },
  {
    id: 'mina',
    city: 'makkah',
    name: { id: 'Mina, Jamarat & Masjid Al-Khaif', en: 'Mina, the Jamarat & al-Khayf Mosque' },
    arabic: 'منى والجمرات ومسجد الخيف',
    coords: [21.4207, 39.873],
    summary: { id: 'Lembah perkemahan jamaah haji, tempat melontar jumrah pada hari-hari tasyriq.', en: 'The valley of pilgrims’ tents, where the jamarat are stoned on the days of Tashriq.' },
    history: [
      {
        id: 'Rasulullah ﷺ bermalam di Mina pada hari-hari tasyriq dan melontar ketiga jumrah. Masjid Al-Khaif di Mina adalah tempat beliau shalat bersama para jamaah haji.',
        en: 'The Prophet ﷺ spent the days of Tashriq in Mina and stoned the three jamarat. Al-Khayf Mosque in Mina is where he prayed with the pilgrims.',
      },
    ],
    virtues: [
      {
        arabic: 'وَاذْكُرُوا اللَّهَ فِي أَيَّامٍ مَعْدُودَاتٍ',
        text: { id: '“Dan berdzikirlah kepada Allah pada hari-hari yang telah ditentukan (hari-hari tasyriq).”', en: '“And remember Allah during the appointed days (the days of Tashriq).”' },
        ref: 'QS. Al-Baqarah: 203',
      },
      {
        text: { id: 'Hari-hari tasyriq adalah hari makan, minum, dan berdzikir kepada Allah.', en: 'The days of Tashriq are days of eating, drinking and remembering Allah.' },
        ref: 'HR. Muslim no. 1141',
      },
    ],
    lessons: [
      { id: 'Melontar jumrah adalah bentuk ketaatan dan dzikir, meneladani syariat yang ditetapkan Rasul ﷺ.', en: 'Stoning is an act of obedience and remembrance following the Prophet’s ﷺ teaching.' },
    ],
    adab: [{ id: 'Melontar dengan tenang, tidak berdesakan berbahaya, dan tidak melempar dengan sandal/benda besar.', en: 'Stone calmly, avoid dangerous crowding, and never throw sandals or large objects.' }],
  },
  {
    id: 'mala',
    city: 'makkah',
    name: { id: 'Pemakaman Ma’la', en: 'Al-Ma’la Cemetery' },
    arabic: 'مقبرة المعلاة',
    coords: [21.4319, 39.8299],
    summary: { id: 'Pemakaman tua Makkah; menurut riwayat sejarah, tempat dimakamkannya Ummul Mukminin Khadijah.', en: 'Makkah’s old cemetery; according to historical reports, the burial place of Khadijah.' },
    history: [
      {
        id: 'Sejarawan Makkah menyebut Khadijah binti Khuwailid, istri pertama Rasulullah ﷺ, dimakamkan di Ma’la (Al-Hajun). Beliau wafat sekitar tiga tahun sebelum hijrah.',
        en: 'Makkan historians report that Khadijah bint Khuwaylid, the Prophet’s ﷺ first wife, was buried at al-Ma’la (al-Hajun). She died about three years before the Hijrah.',
      },
    ],
    virtues: [
      {
        arabic: 'بَشِّرْ خَدِيجَةَ بِبَيْتٍ فِي الْجَنَّةِ مِنْ قَصَبٍ، لَا صَخَبَ فِيهِ وَلَا نَصَبَ',
        text: { id: '“Sampaikan kabar gembira kepada Khadijah dengan sebuah rumah di surga dari mutiara berongga, tiada kebisingan dan kelelahan di dalamnya.” (keutamaan Khadijah)', en: '“Give Khadijah glad tidings of a house in Paradise of hollow pearl, with no noise or toil.” (virtue of Khadijah)' },
        ref: 'HR. Bukhari no. 3820, Muslim no. 2432',
      },
      {
        arabic: 'فَزُورُوا الْقُبُورَ فَإِنَّهَا تُذَكِّرُ الْمَوْتَ',
        text: { id: 'Dalil umum disyariatkannya ziarah kubur bagi laki-laki.', en: 'General evidence for visiting graves, for men.' },
        ref: 'HR. Muslim no. 976',
      },
    ],
    lessons: [{ id: 'Kesetiaan dan pengorbanan Khadijah, wanita pertama yang beriman dan membela Rasulullah ﷺ dengan jiwa dan hartanya.', en: 'Khadijah’s loyalty and sacrifice, the first to believe and support the Prophet ﷺ with her self and wealth.' }],
    adab: [{ id: 'Ucapkan salam dan doa ziarah kubur; tidak meminta kepada penghuni kubur.', en: 'Give salam and the grave-visiting dua; do not ask anything of the deceased.' }],
  },
  {
    id: 'tanim',
    city: 'makkah',
    name: { id: 'Masjid Aisyah (Tan’im)', en: 'Aisha Mosque (at-Tan’im)' },
    arabic: 'مسجد عائشة – التنعيم',
    coords: [21.4652, 39.7863],
    summary: { id: 'Batas tanah halal terdekat dari Masjidil Haram, tempat Aisyah berihram umrah.', en: 'The nearest point outside the Haram, where Aisha entered ihram for Umrah.' },
    history: [
      {
        id: 'Setelah haji wada’, Rasulullah ﷺ memerintahkan Abdurrahman bin Abi Bakar mengantar Aisyah ke Tan’im agar berihram umrah dari sana (HR. Bukhari & Muslim). Masjid di tempat itu kini dikenal sebagai Masjid Aisyah.',
        en: 'After the Farewell Hajj the Prophet ﷺ told Abdur-Rahman ibn Abi Bakr to take Aisha to at-Tan’im to enter ihram for Umrah (Bukhari & Muslim). The mosque there is known as Aisha Mosque.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tan’im adalah tempat keluar dari tanah haram untuk berihram bagi orang yang sudah berada di Makkah, bukan tempat yang memiliki keutamaan khusus. Para ulama berbeda pendapat tentang memperbanyak umrah berulang dari Tan’im; Rasulullah ﷺ dan para sahabat tidak melakukannya.',
      en: 'At-Tan’im is where those already in Makkah leave the Haram to enter ihram; it has no special virtue. Scholars differ on repeating Umrah from at-Tan’im; the Prophet ﷺ and his Companions did not do so.',
    },
    lessons: [{ id: 'Kasih sayang Nabi ﷺ menunaikan keinginan istrinya dalam ibadah.', en: 'The Prophet’s ﷺ kindness in fulfilling his wife’s wish in worship.' }],
    adab: [{ id: 'Berihram dari sini bagi yang berada di Makkah dan ingin umrah; tidak ada shalat khusus ihram.', en: 'Enter ihram here if you are in Makkah and wish to perform Umrah; there is no specific ihram prayer.' }],
  },
];

// ───────────────────────────── THAIF ─────────────────────────────
const TAIF: Ziyarah[] = [
  {
    id: 'masjid-ibnu-abbas',
    city: 'taif',
    name: { id: 'Masjid Abdullah bin Abbas', en: 'Abdullah ibn Abbas Mosque' },
    arabic: 'مسجد عبد الله بن عباس',
    coords: [21.27042, 40.40831],
    summary: { id: 'Masjid utama kota lama Thaif, dinamai dengan sahabat Abdullah bin Abbas yang wafat dan dimakamkan di Thaif.', en: 'The main mosque of old Ta’if, named after the Companion Abdullah ibn Abbas, who died and was buried in Ta’if.' },
    history: [
      {
        id: 'Abdullah bin Abbas adalah sepupu Rasulullah ﷺ dan ulama tafsir para sahabat. Nabi ﷺ mendoakannya, “Ya Allah, ajarkanlah kepadanya Al-Kitab” (HR. Bukhari no. 75) dan “Ya Allah, pahamkanlah ia dalam agama” (HR. Bukhari no. 143). Di akhir hayatnya beliau tinggal di Thaif dan wafat di sana tahun 68 H (sejarawan).',
        en: 'Abdullah ibn Abbas was the Prophet’s ﷺ cousin and the foremost Qur’an exegete among the Companions. The Prophet ﷺ prayed, “O Allah, teach him the Book” (Bukhari 75) and “O Allah, give him understanding of the religion” (Bukhari 143). He spent his last years in Ta’if and died there in 68 AH (historians).',
      },
      {
        id: 'Masjid dibangun di dekat makam beliau dan diperbarui berkali-kali, antara lain pada masa Abbasiyah dan Utsmaniyah. Area pemakaman kini dipisahkan dari masjid dengan dinding. Masjid ini termasuk dalam tahap ketiga Proyek Putra Mahkota untuk pengembangan masjid bersejarah (Okaz).',
        en: 'The mosque was built near his grave and renewed many times, including in the Abbasid and Ottoman eras. The cemetery is now separated from the mosque by a wall. It is part of phase three of the Crown Prince’s project to develop historical mosques (Okaz).',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada dalil keutamaan khusus untuk shalat di masjid ini. Nilainya ada pada sejarah dan teladan Ibnu Abbas dalam menuntut ilmu.',
      en: 'There is no specific evidence for extra merit in praying here. Its value lies in history and in Ibn Abbas’s example of seeking knowledge.',
    },
    lessons: [
      { id: 'Doa Nabi ﷺ untuk Ibnu Abbas menunjukkan bahwa paham agama adalah karunia besar yang patut diminta kepada Allah.', en: 'The Prophet’s ﷺ prayer for Ibn Abbas shows that understanding of the religion is a great gift to ask Allah for.' },
      { id: 'Ibnu Abbas tetap tekun menuntut ilmu dari para sahabat senior meski beliau sendiri kerabat Nabi ﷺ.', en: 'Ibn Abbas kept learning from senior Companions despite being the Prophet’s ﷺ own relative.' },
    ],
    adab: [
      { id: 'Ziarah kubur disunnahkan dengan mengucapkan salam dan mendoakan ahli kubur, seperti doa “Assalamu’alaikum ahlad diyar minal mu’minin wal muslimin…” (HR. Muslim no. 974–975).', en: 'Visiting graves is Sunnah: greet and pray for the dead, e.g. “Peace be upon you, people of the abodes, believers and Muslims…” (Muslim 974–975).' },
      { id: 'Jangan berdoa atau meminta kepada penghuni kubur, mengusap dinding/pagar makam, atau shalat menghadap kubur: “Janganlah kalian duduk di atas kubur dan jangan shalat menghadapnya” (HR. Muslim no. 972).', en: 'Do not pray to or ask from the dead, wipe the grave walls, or pray facing graves: “Do not sit on graves nor pray towards them” (Muslim 972).' },
    ],
  },
  {
    id: 'masjid-addas',
    city: 'taif',
    name: { id: 'Masjid Addas (Al-Matsnah)', en: 'Addas Mosque (al-Mathnah)' },
    arabic: 'مسجد عداس',
    coords: [21.25769, 40.39081],
    summary: { id: 'Masjid kecil di kebun Al-Matsnah, dikaitkan dengan kisah Addas yang menemui Rasulullah ﷺ sepulang dakwah dari Thaif.', en: 'A small mosque in the al-Mathnah orchards, linked to the story of Addas meeting the Prophet ﷺ after his mission to Ta’if.' },
    history: [
      {
        id: 'Pada tahun ke-10 kenabian, Rasulullah ﷺ berdakwah ke Thaif dan ditolak para pemuka Tsaqif. Beliau sendiri menyebut hari itu sebagai hari terberat yang beliau alami dari kaumnya, lebih berat daripada Perang Uhud (HR. Bukhari no. 3231, Muslim no. 1795).',
        en: 'In the 10th year of prophethood, the Prophet ﷺ called the people of Ta’if to Islam and was rejected by the Thaqif chiefs. He himself described that day as the hardest he faced from his people, harder than Uhud (Bukhari 3231, Muslim 1795).',
      },
      {
        id: 'Menurut kitab sirah (Ibnu Ishaq, Sirah Ibnu Hisyam), beliau lalu berteduh di kebun milik ‘Utbah dan Syaibah bin Rabi’ah. Budak mereka yang beragama Nasrani dari Ninawa, Addas, mengantarkan setangkai anggur, mendengar beliau membaca “Bismillah”, lalu masuk Islam. Riwayat ini masyhur dalam sirah namun sanadnya tidak sampai derajat shahih.',
        en: 'According to the sirah (Ibn Ishaq, Ibn Hisham), he then rested in an orchard owned by ‘Utbah and Shaybah ibn Rabi’ah. Their Christian slave from Nineveh, Addas, brought him grapes, heard him say “Bismillah”, and embraced Islam. The account is well known in the sirah but its chain does not reach the level of sahih.',
      },
      {
        id: 'Bangunan masjid yang ada sekarang dibangun jauh setelah masa Nabi ﷺ. Lokasinya di kawasan pertanian Al-Matsnah, dekat Masjid Al-Qanthorah (Al-Madhun) dari masa Utsmaniyah.',
        en: 'The present building dates from long after the Prophet’s ﷺ time. It lies in the al-Mathnah farmland, near the Ottoman-era al-Qantarah (al-Madhun) Mosque.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada dalil keutamaan khusus untuk shalat di masjid ini. Lokasi persis peristiwa Addas pun hanya berdasarkan riwayat sirah dan tradisi setempat.',
      en: 'There is no specific evidence for extra merit in praying here. Even the exact spot of the Addas story rests only on sirah reports and local tradition.',
    },
    lessons: [
      { id: 'Kesabaran Nabi ﷺ: saat malaikat penjaga gunung menawarkan untuk menimpakan dua gunung kepada penduduk Makkah, beliau menjawab, “Aku berharap Allah mengeluarkan dari keturunan mereka orang yang menyembah Allah semata” (HR. Bukhari no. 3231, Muslim no. 1795).', en: 'The Prophet’s ﷺ patience: when the angel of the mountains offered to crush the people of Makkah between two mountains, he said, “I hope Allah will bring from their descendants people who worship Allah alone” (Bukhari 3231, Muslim 1795).' },
      { id: 'Penolakan bukan akhir dakwah. Beberapa tahun kemudian Tsaqif masuk Islam dan menjadi pembela Islam.', en: 'Rejection is not the end of da’wah. Years later Thaqif accepted Islam and defended it.' },
    ],
    adab: [
      { id: 'Tidak ada shalat atau doa khusus yang disyariatkan di sini; bila masuk masjid, cukup shalat tahiyatul masjid seperti di masjid lain.', en: 'No specific prayer or dua is prescribed here; on entering, pray tahiyyat al-masjid as in any mosque.' },
      { id: 'Masjid Al-Kuu’ di dekatnya oleh sebagian peziarah disebut “Masjid Ali”, padahal tidak ada dasar bahwa Ali bin Abi Thalib menyertai Nabi ﷺ ke Thaif; masjid itu dibangun berabad-abad kemudian (Arab News, 2018).', en: 'The nearby al-Kou’ Mosque is called “Ali’s Mosque” by some visitors, but there is no basis that Ali accompanied the Prophet ﷺ to Ta’if; it was built centuries later (Arab News, 2018).' },
      { id: 'Akses melalui jalan sempit di kebun dan masjid sempat tercatat tutup sementara di Google Maps; cek kondisi terbaru sebelum berangkat.', en: 'Access is via a narrow farm lane and the mosque has been listed as temporarily closed on Google Maps; check the latest status before going.' },
    ],
  },
  {
    id: 'miqat-qarnul-manazil',
    city: 'taif',
    name: { id: 'Miqat Qarnul Manazil (As-Sail Al-Kabir)', en: 'Miqat Qarn al-Manazil (As-Sayl al-Kabir)' },
    arabic: 'ميقات قرن المنازل – السيل الكبير',
    coords: [21.63269, 40.42756],
    summary: { id: 'Miqat yang ditetapkan Rasulullah ﷺ untuk penduduk Najd, di jalur Riyadh–Thaif–Makkah.', en: 'The miqat the Prophet ﷺ set for the people of Najd, on the Riyadh–Ta’if–Makkah route.' },
    history: [
      {
        id: 'Qarnul Manazil (disebut juga Qarnuts Tsa’alib) adalah lembah di utara kota Thaif. Masjid miqatnya kini dikenal sebagai As-Sail Al-Kabir, sekitar 75–80 km dari Masjidil Haram (Saudipedia).',
        en: 'Qarn al-Manazil (also called Qarn ath-Tha’alib) is a valley north of Ta’if. Its miqat mosque is now known as As-Sayl al-Kabir, about 75–80 km from al-Masjid al-Haram (Saudipedia).',
      },
      {
        id: 'Miqat ini juga dipakai jamaah dari kawasan Teluk dan sebagian jamaah luar negeri yang datang melalui Thaif atau Riyadh.',
        en: 'It is also used by pilgrims from the Gulf and some international pilgrims arriving via Ta’if or Riyadh.',
      },
    ],
    virtues: [
      {
        arabic: 'وَقَّتَ رَسُولُ اللَّهِ ﷺ لِأَهْلِ الْمَدِينَةِ ذَا الْحُلَيْفَةِ، وَلِأَهْلِ الشَّامِ الْجُحْفَةَ، وَلِأَهْلِ نَجْدٍ قَرْنَ الْمَنَازِلِ، وَلِأَهْلِ الْيَمَنِ يَلَمْلَمَ، هُنَّ لَهُنَّ وَلِمَنْ أَتَى عَلَيْهِنَّ مِنْ غَيْرِ أَهْلِهِنَّ مِمَّنْ أَرَادَ الْحَجَّ وَالْعُمْرَةَ',
        text: { id: 'Ibnu Abbas berkata: “Rasulullah ﷺ menetapkan miqat bagi penduduk Madinah Dzulhulaifah, bagi penduduk Syam Al-Juhfah, bagi penduduk Najd Qarnul Manazil, dan bagi penduduk Yaman Yalamlam. Miqat-miqat itu untuk penduduknya dan untuk orang lain yang melewatinya yang hendak berhaji atau berumrah.”', en: 'Ibn Abbas said: “The Messenger of Allah ﷺ fixed Dhul-Hulayfah for Madinah, al-Juhfah for Sham, Qarn al-Manazil for Najd and Yalamlam for Yemen. They are for their people and for others passing them who intend Hajj or Umrah.”' },
        ref: 'HR. Bukhari no. 1524, Muslim no. 1181',
      },
    ],
    lessons: [
      { id: 'Batas ibadah ditentukan oleh syariat; ketaatan pada batas itu adalah bagian dari ibadah.', en: 'The limits of worship are set by the Shari’ah; keeping them is part of worship.' },
    ],
    adab: [
      { id: 'Siapa pun yang berniat haji atau umrah dan melewati miqat ini wajib berihram sebelum melewatinya. Ini berlaku juga bagi jamaah yang dari Thaif menuju Makkah.', en: 'Anyone intending Hajj or Umrah who passes this miqat must enter ihram before passing it, including those travelling from Ta’if to Makkah.' },
      { id: 'Tidak ada shalat khusus ihram; dianjurkan berihram setelah shalat fardhu bila bertepatan waktunya.', en: 'There is no specific ihram prayer; it is recommended to enter ihram after an obligatory prayer if it coincides.' },
    ],
  },
  {
    id: 'miqat-wadi-muhrim',
    city: 'taif',
    name: { id: 'Miqat Wadi Muhrim (Al-Hada)', en: 'Miqat Wadi Muhrim (al-Hada)' },
    arabic: 'ميقات وادي محرم',
    coords: [21.34624, 40.32718],
    summary: { id: 'Bagian atas lembah Qarnul Manazil, tempat jamaah dari Thaif berihram sebelum turun ke Makkah melalui jalan Al-Hada.', en: 'The upper part of the Qarn al-Manazil valley, where pilgrims from Ta’if enter ihram before descending to Makkah via the al-Hada road.' },
    history: [
      {
        id: 'Setelah jalan pegunungan Al-Hada (Al-Kurr) dibangun, para ulama menetapkan Wadi Muhrim sebagai “miqat atas” Qarnul Manazil, karena nama Qarnul Manazil mencakup seluruh lembah. Berihram di sini atau di As-Sail Al-Kabir sama-sama sah (Saudipedia, Otoritas Warisan Budaya Saudi).',
        en: 'After the al-Hada (al-Kurr) mountain road was built, scholars designated Wadi Muhrim as the “upper miqat” of Qarn al-Manazil, as the name covers the whole valley. Entering ihram here or at As-Sayl al-Kabir are both valid (Saudipedia, Saudi Heritage Commission).',
      },
      {
        id: 'Masjidnya berada di ketinggian sekitar 2.000 m, ±15 km di barat laut pusat Thaif dan ±76 km dari Masjidil Haram melalui jalan Al-Hada (Saudipedia).',
        en: 'The mosque sits at about 2,000 m, ±15 km northwest of central Ta’if and ±76 km from al-Masjid al-Haram via the al-Hada road (Saudipedia).',
      },
    ],
    virtues: [
      {
        text: { id: 'Wadi Muhrim termasuk lembah Qarnul Manazil yang ditetapkan Rasulullah ﷺ sebagai miqat penduduk Najd (lihat hadits Ibnu Abbas).', en: 'Wadi Muhrim is part of the Qarn al-Manazil valley that the Prophet ﷺ set as the miqat for Najd (see the hadith of Ibn Abbas).' },
        ref: 'HR. Bukhari no. 1524, Muslim no. 1181',
      },
    ],
    lessons: [
      { id: 'Syariat memudahkan: satu miqat bisa dicapai dari dua jalur yang berbeda.', en: 'The Shari’ah makes things easy: one miqat can be reached from two different routes.' },
    ],
    adab: [
      { id: 'Jamaah yang berangkat dari hotel di Thaif untuk umrah melalui jalan Al-Hada wajib berihram paling lambat di sini.', en: 'Pilgrims leaving Ta’if hotels for Umrah via the al-Hada road must enter ihram here at the latest.' },
      { id: 'Jalan Al-Hada berkelok tajam dan sering berkabut; berangkatlah dengan waktu yang cukup.', en: 'The al-Hada road is winding and often foggy; leave with plenty of time.' },
    ],
  },
  {
    id: 'souq-ukazh',
    city: 'taif',
    name: { id: 'Souq Ukazh', en: 'Souq ‘Ukaz' },
    arabic: 'سوق عكاظ',
    coords: [21.4738, 40.6461],
    summary: { id: 'Lokasi pasar tahunan terbesar bangsa Arab masa jahiliah, kini dihidupkan kembali sebagai festival budaya.', en: 'Site of the largest annual Arab market of the pre-Islamic era, now revived as a cultural festival.' },
    history: [
      {
        id: 'Ukazh, Majannah, dan Dzul Majaz adalah pasar-pasar musiman bangsa Arab di masa jahiliah. Setelah Islam datang, para sahabat merasa berdosa berdagang di musim haji, lalu turun ayat, “Tidak ada dosa bagimu mencari karunia (rezeki) dari Rabbmu” (QS. Al-Baqarah: 198) (HR. Bukhari no. 1770).',
        en: '‘Ukaz, Majannah and Dhul-Majaz were seasonal Arab markets before Islam. When Islam came, the Companions felt it sinful to trade in the Hajj season, so the verse was revealed: “There is no sin on you in seeking bounty from your Lord” (2:198) (Bukhari 1770).',
      },
      {
        id: 'Pasar ini menjadi ajang perdagangan dan perlombaan syair para penyair Arab. Rasulullah ﷺ mendatangi kabilah-kabilah di pasar musim seperti Ukazh dan Majannah untuk menyampaikan dakwah (HR. Ahmad dari Jabir bin Abdillah, dinilai shahih oleh Al-Albani).',
        en: 'It hosted trade and poetry contests of Arab poets. The Prophet ﷺ visited the tribes at seasonal markets such as ‘Ukaz and Majannah to convey his message (Ahmad, from Jabir; graded sahih by al-Albani).',
      },
      {
        id: 'Lokasinya sempat diperdebatkan hingga diidentifikasi kembali oleh sejarawan Muhammad bin Abdullah Al-Bulaihid, di pertemuan lembah Syirb dan Al-Ukhaidhir, ±35 km timur laut Thaif. Kini dibangun desa budaya dan festival tahunan Souq Ukazh.',
        en: 'Its location was disputed until historian Muhammad ibn Abdullah al-Bulayhid identified it at the meeting of the Shirb and al-Ukhaydir valleys, ±35 km northeast of Ta’if. A cultural village and the annual Souq ‘Ukaz festival now stand there.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tempat ini bernilai sejarah, bukan tempat ibadah. Tidak ada keutamaan khusus mengunjunginya.',
      en: 'This is a historical site, not a place of worship. There is no special merit in visiting it.',
    },
    lessons: [
      { id: 'Berdagang di musim haji dibolehkan selama tidak melalaikan ibadah.', en: 'Trading in the Hajj season is allowed as long as it does not distract from worship.' },
      { id: 'Nabi ﷺ memanfaatkan keramaian untuk menyampaikan kebenaran dengan sabar meski banyak ditolak.', en: 'The Prophet ﷺ used gatherings to convey the truth patiently despite frequent rejection.' },
    ],
    adab: [
      { id: 'Desa budaya dan festival biasanya ramai saat musim panas; jadwal dan tiket berubah tiap tahun, cek pengumuman resmi sebelum berkunjung.', en: 'The cultural village and festival are busiest in summer; schedules and tickets change yearly, so check official announcements first.' },
      { id: 'Sebagian pertunjukan festival bisa mengandung musik; pilih kegiatan yang sesuai dengan adab seorang muslim.', en: 'Some festival shows may include music; choose activities that suit a Muslim’s manners.' },
    ],
  },
];

export const ZIYARAH: Ziyarah[] = [...MAKKAH, ...MADINAH, ...TAIF];

/** Adab umum ziyarah (berlaku di semua tempat). */
export const ZIYARAH_GENERAL: Dalil[] = [
  {
    text: {
      id: 'Perjalanan khusus dalam rangka ibadah hanya ke tiga masjid (Masjidil Haram, Masjid Nabawi, Masjidil Aqsha). Mengunjungi tempat bersejarah lain saat sudah berada di kota tersebut diperbolehkan untuk mengambil pelajaran.',
      en: 'Travelling specifically for worship is only to the three mosques. Visiting other historical places while already in the city is permitted for the lessons they hold.',
    },
    ref: 'HR. Bukhari no. 1189, Muslim no. 1397',
  },
  {
    text: {
      id: 'Ibadah dan pencarian berkah dibangun di atas dalil. Mengusap dinding, tiang, kubur, atau mengambil tanah dan batu untuk berkah tidak ada contohnya dari Rasulullah ﷺ dan para sahabat.',
      en: 'Worship and seeking blessing must rest on evidence. Wiping walls, pillars or graves, or taking soil and stones for blessing, has no precedent from the Prophet ﷺ or his Companions.',
    },
    ref: 'Kaidah: “Barang siapa mengamalkan suatu amalan yang tidak ada tuntunannya dari kami, maka amalan itu tertolak.” HR. Muslim no. 1718',
  },
  {
    text: {
      id: 'Doa dan permohonan hanya ditujukan kepada Allah. Ziarah kubur untuk mendoakan penghuninya dan mengingat akhirat, bukan meminta kepada mereka.',
      en: 'Supplication is to Allah alone. Graves are visited to pray for the deceased and remember the Hereafter, not to ask of them.',
    },
    ref: 'QS. Al-Jinn: 18; HR. Muslim no. 976',
  },
  {
    text: {
      id: 'Jaga keselamatan diri dan orang lain, ikuti arahan petugas, dan jangan mengotori tempat-tempat bersejarah.',
      en: 'Protect yourself and others, follow officials’ guidance, and keep historical sites clean.',
    },
    ref: 'Kaidah: tidak boleh membahayakan diri dan orang lain (HR. Ibnu Majah no. 2341)',
  },
];
