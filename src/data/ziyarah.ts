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
    id: 'mimbar-nabawi',
    city: 'madinah',
    name: { id: 'Mimbar & Mihrab Nabi ﷺ', en: 'The Prophet’s ﷺ Minbar & Mihrab' },
    arabic: 'المنبر والمحراب النبوي',
    coords: [24.46728, 39.61108],
    summary: { id: 'Tempat Nabi ﷺ berkhutbah dan mengimami shalat, di sisi barat Raudhah.', en: 'Where the Prophet ﷺ gave sermons and led prayer, on the western side of the Rawdah.' },
    history: [
      {
        id: 'Awalnya Nabi ﷺ berkhutbah sambil bersandar pada batang kurma. Kemudian dibuatkan mimbar tiga anak tangga dari kayu tamariska hutan Al-Ghabah oleh seorang tukang kayu milik seorang wanita Anshar (HR. Bukhari no. 917).',
        en: 'At first the Prophet ﷺ preached leaning on a palm trunk. Later a three-step minbar was made from tamarisk wood of al-Ghabah by the carpenter of an Ansari woman (Bukhari 917).',
      },
      {
        id: 'Ketika beliau pindah ke mimbar, batang kurma itu merintih seperti anak kecil hingga Nabi ﷺ turun dan memeluknya, lalu ia tenang (HR. Bukhari no. 3583). Kisah ini termasuk tanda kenabian yang paling masyhur.',
        en: 'When he moved to the minbar, the palm trunk moaned like a child until the Prophet ﷺ came down and embraced it, and it calmed (Bukhari 3583). It is among the best-known signs of prophethood.',
      },
      {
        id: 'Mimbar dan mihrab yang terlihat sekarang adalah buatan masa-masa sesudahnya. Mimbar marmer yang ada dihadiahkan Sultan Utsmani Murad III pada 998 H, dan mihrab di Raudhah menandai posisi Nabi ﷺ mengimami shalat (sejarawan).',
        en: 'The minbar and mihrab seen today are from later periods. The marble minbar was given by the Ottoman Sultan Murad III in 998 AH, and the mihrab in the Rawdah marks where the Prophet ﷺ led prayer (historians).',
      },
    ],
    virtues: [
      {
        arabic: 'مَا بَيْنَ بَيْتِي وَمِنْبَرِي رَوْضَةٌ مِنْ رِيَاضِ الْجَنَّةِ، وَمِنْبَرِي عَلَى حَوْضِي',
        text: { id: '“Antara rumahku dan mimbarku adalah taman dari taman-taman surga, dan mimbarku berada di atas telagaku.”', en: '“Between my house and my minbar is a garden of the gardens of Paradise, and my minbar is over my Pool.”' },
        ref: 'HR. Bukhari no. 1196, Muslim no. 1391',
      },
    ],
    lessons: [
      { id: 'Batang kurma pun merindukan Nabi ﷺ; manusia lebih pantas mencintai beliau dengan mengikuti sunnahnya.', en: 'Even a palm trunk longed for the Prophet ﷺ; people have more reason to love him by following his Sunnah.' },
      { id: 'Mimbar dibuat agar khutbah terdengar dan terlihat: sarana dakwah boleh dikembangkan sesuai kebutuhan.', en: 'The minbar was made so the sermon could be seen and heard: means of da’wah may be developed as needed.' },
    ],
    adab: [
      { id: 'Area mimbar dan mihrab termasuk Raudhah yang diatur dengan izin Nusuk. Shalat dan berdoalah dengan tenang; tidak ada tuntunan mengusap mimbar atau mihrab.', en: 'The minbar and mihrab lie within the Rawdah, accessed with a Nusuk permit. Pray calmly; there is no basis for wiping the minbar or mihrab.' },
    ],
    insideMosque: true,
  },
  {
    id: 'suffah',
    city: 'madinah',
    name: { id: 'As-Suffah', en: 'as-Suffah' },
    arabic: 'الصُّفَّة',
    coords: [24.46762, 39.61138],
    summary: { id: 'Serambi beratap di sisi utara masjid Nabi ﷺ, tempat tinggal sahabat miskin yang mendalami ilmu (Ahlus Suffah).', en: 'The roofed platform on the north side of the Prophet’s ﷺ mosque, home to poor Companions devoted to learning (Ahl as-Suffah).' },
    history: [
      {
        id: 'Setelah kiblat berpindah ke Ka’bah, bagian utara masjid diberi atap dan dijadikan tempat bernaung para muhajirin yang tidak punya rumah atau keluarga. Nabi ﷺ menyebut mereka “tamu-tamu Islam” dan mengirimkan kepada mereka sedekah yang beliau terima (HR. Bukhari no. 6452).',
        en: 'After the qiblah changed to the Ka’bah, the north part of the mosque was roofed and became a shelter for emigrants without homes or families. The Prophet ﷺ called them “the guests of Islam” and sent them the charity he received (Bukhari 6452).',
      },
      {
        id: 'Abu Hurairah termasuk penghuninya. Ia menjelaskan bahwa ia banyak meriwayatkan hadits karena selalu menyertai Nabi ﷺ dengan perut seadanya, sementara sahabat lain sibuk berdagang dan bertani (HR. Bukhari no. 118).',
        en: 'Abu Hurayrah was among them. He explained that he narrated so much because he stayed with the Prophet ﷺ content with little food, while others were busy trading and farming (Bukhari 118).',
      },
      {
        id: 'Sekarang yang ditandai sebagai Suffah adalah panggung yang ditinggikan di belakang (utara) kamar makam Nabi ﷺ, di dalam bagian masjid lama.',
        en: 'Today a raised platform behind (north of) the Prophet’s ﷺ chamber, inside the old mosque, is marked as the Suffah.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada keutamaan khusus shalat di panggung Suffah dibanding bagian Masjid Nabawi lainnya; seluruh masjid mendapat keutamaan seribu kali lipat.',
      en: 'Praying on the Suffah platform has no extra merit over the rest of the Prophet’s Mosque; the whole mosque carries the thousandfold reward.',
    },
    lessons: [
      { id: 'Masjid Nabi ﷺ bukan hanya tempat shalat, tetapi juga sekolah dan tempat menolong kaum lemah.', en: 'The Prophet’s ﷺ mosque was not only for prayer but also a school and a refuge for the weak.' },
      { id: 'Kesungguhan menuntut ilmu dengan hidup sederhana melahirkan perawi hadits terbanyak.', en: 'Devotion to learning with a simple life produced the most prolific hadith narrator.' },
    ],
    adab: [
      { id: 'Bila duduk di sana untuk membaca Al-Qur’an atau mengikuti halaqah, jaga ketenangan dan beri ruang bagi jamaah lain; area ini dekat jalur ziarah makam yang padat.', en: 'If you sit there to read the Qur’an or join a circle, keep quiet and leave room for others; it is next to the busy grave-visit route.' },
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
      {
        id: 'Dahulu masjid ini memiliki dua mihrab, satu ke arah Baitul Maqdis dan satu ke Ka’bah, sebagai pengingat peristiwa itu. Pada renovasi modern, mihrab ke arah Baitul Maqdis ditutup sehingga kini hanya ada mihrab ke Ka’bah.',
        en: 'The mosque once had two mihrabs, one towards Jerusalem and one towards the Ka’bah, as a reminder of the event. In modern renovation the Jerusalem-facing mihrab was closed, leaving only the one towards the Ka’bah.',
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
  {
    id: 'kebun-kurma',
    city: 'madinah',
    name: { id: 'Kebun Kurma Al-‘Aliyah (Quba)', en: 'Date Orchards of al-‘Aliyah (Quba)' },
    arabic: 'مزارع النخيل – العالية',
    coords: [24.435, 39.615],
    summary: { id: 'Kebun-kebun kurma di dataran tinggi selatan Madinah, asal kurma Ajwa yang disebut dalam hadits.', en: 'Palm orchards on the southern uplands of Madinah, home of the Ajwa dates mentioned in hadith.' },
    history: [
      {
        id: 'Sejak masa Nabi ﷺ, Madinah adalah kota kebun kurma. Al-‘Aliyah atau Al-‘Awali adalah dataran yang lebih tinggi di selatan dan timur kota, di sekitar Quba, tempat banyak kebun para sahabat.',
        en: 'Since the Prophet’s ﷺ time Madinah has been a city of palm groves. Al-‘Aliyah (al-‘Awali) is the higher ground to the south and east, around Quba, where many Companions had orchards.',
      },
      {
        id: 'Kini banyak kebun dan toko kurma di sepanjang jalan Quba dan kawasan selatan Madinah yang menerima kunjungan jamaah untuk melihat pohon kurma dan membeli langsung.',
        en: 'Today many farms and date shops along the Quba road and southern Madinah welcome pilgrims to see the palms and buy directly.',
      },
    ],
    virtues: [
      {
        arabic: 'مَنْ تَصَبَّحَ كُلَّ يَوْمٍ سَبْعَ تَمَرَاتٍ عَجْوَةً لَمْ يَضُرَّهُ فِي ذَلِكَ الْيَوْمِ سُمٌّ وَلَا سِحْرٌ',
        text: { id: '“Barang siapa di pagi hari makan tujuh butir kurma Ajwa, ia tidak akan dicelakai racun maupun sihir pada hari itu.”', en: '“Whoever eats seven Ajwa dates in the morning will not be harmed by poison or magic that day.”' },
        ref: 'HR. Bukhari no. 5445, Muslim no. 2047',
      },
      {
        text: { id: '“Sesungguhnya pada Ajwa dari Al-‘Aliyah terdapat kesembuhan.”', en: '“In the Ajwa of al-‘Aliyah there is healing.”' },
        ref: 'HR. Muslim no. 2048',
      },
    ],
    lessons: [
      { id: 'Rezeki halal dari bertani dan berkebun dimuliakan; banyak sahabat Anshar hidup dari kebun kurma.', en: 'Lawful earnings from farming are honourable; many Ansar lived from their palm groves.' },
    ],
    adab: [
      { id: 'Sebagian ulama mengaitkan keutamaan di atas dengan Ajwa Madinah, khususnya dari Al-‘Aliyah. Tanyakan asal kurma kepada penjual dan jangan mudah percaya label “Ajwa” tanpa kejelasan.', en: 'Some scholars tie the merit to Madinah’s Ajwa, especially from al-‘Aliyah. Ask sellers about origin and do not trust an “Ajwa” label blindly.' },
      { id: 'Yakini manfaat kurma sebatas yang disebut hadits, tanpa menjadikannya jimat.', en: 'Believe in dates’ benefits only as far as the hadith states, without treating them as charms.' },
      { id: 'Saat membeli, bandingkan harga, tawar dengan sopan, dan simpan bukti pembelian untuk barang mahal.', en: 'When buying, compare prices, bargain politely and keep receipts for expensive items.' },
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
      {
        id: 'Pintu Ka’bah berada di sisi timur, kira-kira dua meter di atas lantai thawaf. Nabi ﷺ menjelaskan bahwa Quraisy meninggikannya agar hanya orang yang mereka kehendaki yang bisa masuk, dan beliau berkeinginan membuat dua pintu yang rata dengan tanah (HR. Bukhari no. 1584).',
        en: 'The Ka’bah’s door is on its east side, about two metres above the tawaf floor. The Prophet ﷺ explained that Quraysh raised it so only those they chose could enter, and he wished to make two doors at ground level (Bukhari 1584).',
      },
      {
        id: 'Pada Fathu Makkah, Nabi ﷺ mengembalikan kunci Ka’bah kepada Utsman bin Thalhah dari Bani Syaibah, dan hingga kini keluarga itu yang memegangnya (sirah; riwayat sabda “ambillah untuk selamanya” dikeluarkan Ath-Thabarani dan diperselisihkan sanadnya).',
        en: 'At the Conquest of Makkah the Prophet ﷺ returned the key of the Ka’bah to Uthman ibn Talhah of Banu Shaybah, and the family keeps it to this day (sirah; the wording “take it forever” is reported by at-Tabarani with a disputed chain).',
      },
      {
        id: 'Kiswah adalah kain hitam bersulam ayat Al-Qur’an dengan benang emas dan perak yang menutupi Ka’bah sebagai bentuk pemuliaan; ia bukan bagian dari bangunan Ka’bah. Kini dibuat di Kompleks Kiswah Raja Abdulaziz di Umm Al-Jud dan diganti setiap tahun pada awal Muharram.',
        en: 'The kiswah is the black cloth embroidered with Qur’anic verses in gold and silver thread that covers the Ka’bah to honour it; it is not part of the building. It is made at the King Abdulaziz Kiswah Complex in Umm al-Jud and replaced each year at the start of Muharram.',
      },
      {
        id: 'Di atap sisi utara terdapat Mizab Ar-Rahmah, talang berlapis emas yang mengalirkan air hujan dari atap ke dalam Hijr Ismail.',
        en: 'On the northern roof edge is Mizab ar-Rahmah, the gold-plated spout that drains rainwater from the roof into the Hijr.',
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
      { id: 'Tidak ada hadits shahih tentang doa khusus di bawah Mizab, begitu pula lafaz tertentu saat Ka’bah pertama kali terlihat; berdoalah dengan doa apa saja yang baik.', en: 'There is no authentic hadith for a special dua under the Mizab or on first seeing the Ka’bah; make any good dua you wish.' },
      { id: 'Thawaf hanya disyariatkan mengelilingi Ka’bah; tidak ada thawaf di sekitar makam, bangunan, atau tempat lain.', en: 'Tawaf is prescribed only around the Ka’bah; there is no tawaf around graves, buildings or other places.' },
    ],
    insideMosque: true,
  },
  {
    id: 'hajar-aswad',
    city: 'makkah',
    name: { id: 'Hajar Aswad', en: 'The Black Stone (al-Hajar al-Aswad)' },
    arabic: 'الحجر الأسود',
    coords: [21.42245, 39.82634],
    summary: { id: 'Batu di sudut tenggara Ka’bah, titik mulai dan akhir setiap putaran thawaf.', en: 'The stone in the south-eastern corner of the Ka’bah, where every circuit of tawaf begins and ends.' },
    history: [
      {
        id: 'Hajar Aswad terpasang di sudut Ka’bah setinggi kira-kira satu setengah meter dan kini dibingkai perak. Thawaf dimulai sejajar dengannya dan dihitung satu putaran setiap kali kembali ke garis itu.',
        en: 'The Black Stone sits about one and a half metres high in a corner of the Ka’bah, now set in a silver frame. Tawaf starts in line with it, and each return to that line completes a circuit.',
      },
      {
        id: 'Pada tahun 317 H kelompok Qaramithah menyerbu Makkah dan membawa Hajar Aswad ke wilayah timur Jazirah Arab (Hajar/Bahrain). Batu itu baru dikembalikan ke tempatnya sekitar dua puluh tahun kemudian, pada 339 H (sejarawan, antara lain Ibnu Katsir dalam Al-Bidayah wan Nihayah).',
        en: 'In 317 AH the Qarmatians raided Makkah and carried the Black Stone off to eastern Arabia (Hajar/Bahrain). It was returned some twenty years later, in 339 AH (historians, incl. Ibn Kathir in al-Bidayah wan-Nihayah).',
      },
    ],
    virtues: [
      {
        arabic: 'نَزَلَ الْحَجَرُ الْأَسْوَدُ مِنَ الْجَنَّةِ وَهُوَ أَشَدُّ بَيَاضًا مِنَ اللَّبَنِ فَسَوَّدَتْهُ خَطَايَا بَنِي آدَمَ',
        text: { id: '“Hajar Aswad turun dari surga dalam keadaan lebih putih dari susu, lalu dosa-dosa anak Adam menghitamkannya.”', en: '“The Black Stone came down from Paradise whiter than milk, and the sins of the children of Adam turned it black.”' },
        ref: 'HR. Tirmidzi no. 877; dishahihkan Al-Albani',
      },
      {
        text: { id: 'Pada hari kiamat Allah akan membangkitkan Hajar Aswad dengan dua mata untuk melihat dan lisan untuk berbicara, menjadi saksi bagi siapa saja yang menyentuhnya dengan benar.', en: 'On the Day of Resurrection Allah will raise the Black Stone with eyes that see and a tongue that speaks, testifying for whoever touched it sincerely.' },
        ref: 'HR. Tirmidzi no. 961; dihasankan Tirmidzi, dishahihkan Al-Albani',
      },
    ],
    lessons: [
      { id: 'Ucapan Umar, “Aku tahu engkau hanyalah batu…”, mengajarkan bahwa kita memuliakan Hajar Aswad karena mengikuti Nabi ﷺ, bukan karena batunya memiliki kekuatan (HR. Bukhari no. 1597, Muslim no. 1270).', en: 'Umar’s words, “I know you are only a stone…”, teach that we honour the Black Stone to follow the Prophet ﷺ, not because the stone has power (Bukhari 1597, Muslim 1270).' },
      { id: 'Dosa meninggalkan bekas, sebagaimana Allah menghitamkan batu yang dahulu putih; maka perbanyak taubat selama di Tanah Suci.', en: 'Sins leave marks, as the once-white stone was blackened; so repent often while in the Holy Land.' },
    ],
    adab: [
      { id: 'Saat ramai, cukup menghadap ke arahnya, berisyarat dengan tangan kanan, dan bertakbir. Nabi ﷺ pernah thawaf di atas unta dan berisyarat ke rukun setiap kali melewatinya sambil bertakbir (HR. Bukhari no. 1613).', en: 'When crowded, simply face it, point with the right hand and say takbir. The Prophet ﷺ did tawaf on a camel, pointing to the corner and saying takbir each time he passed (Bukhari 1613).' },
      { id: 'Mencium atau menyentuhnya sunnah, sedangkan menyakiti sesama muslim haram. Jangan mendorong, berdesakan, atau memaksakan diri, terlebih bagi perempuan dan lansia.', en: 'Kissing or touching it is Sunnah, while harming a fellow Muslim is forbidden. Do not push or force your way, especially women and the elderly.' },
      { id: 'Isyarat tidak perlu diikuti dengan mencium tangan, dan tidak ada tuntunan mengusap-usap bingkai peraknya.', en: 'There is no need to kiss your hand after pointing, and no basis for rubbing the silver frame.' },
    ],
    insideMosque: true,
  },
  {
    id: 'hijr-ismail',
    city: 'makkah',
    name: { id: 'Hijr Ismail (Al-Hathim)', en: 'Hijr Isma’il (al-Hatim)' },
    arabic: 'حجر إسماعيل – الحطيم',
    coords: [21.42275, 39.82627],
    summary: { id: 'Area setengah lingkaran berdinding rendah di sisi utara Ka’bah yang sebagiannya termasuk bangunan Ka’bah.', en: 'The semicircular low-walled area on the north side of the Ka’bah, part of which belongs to the Ka’bah itself.' },
    history: [
      {
        id: 'Ketika membangun ulang Ka’bah sebelum kenabian, Quraisy kekurangan dana dari harta yang halal, sehingga mereka tidak memasukkan sebagian sisi utara ke dalam bangunan. Bagian itu ditandai dengan dinding rendah melengkung yang kini disebut Al-Hathim.',
        en: 'When Quraysh rebuilt the Ka’bah before prophethood, they lacked lawful funds and left part of the north side out of the building. That part is marked by a low curved wall now called al-Hatim.',
      },
      {
        id: 'Aisyah bertanya apakah dinding (area) itu termasuk Ka’bah, dan Nabi ﷺ menjawab, “Ya.” Beliau juga bersabda bahwa seandainya kaumnya tidak baru saja meninggalkan masa jahiliah, beliau akan memasukkannya kembali ke dalam bangunan (HR. Bukhari no. 1584, Muslim no. 1333).',
        en: 'Aisha asked whether that area was part of the House, and the Prophet ﷺ said, “Yes.” He added that, were his people not fresh from ignorance, he would have rebuilt it into the Ka’bah (Bukhari 1584, Muslim 1333).',
      },
    ],
    virtues: [
      {
        text: { id: 'Nabi ﷺ berkata kepada Aisyah yang ingin masuk ke dalam Ka’bah: “Shalatlah di Hijr jika engkau ingin masuk ke dalam Baitullah, karena ia adalah bagian dari Baitullah.”', en: 'The Prophet ﷺ told Aisha, who wished to enter the Ka’bah: “Pray in the Hijr if you want to enter the House, for it is part of the House.”' },
        ref: 'HR. Abu Dawud no. 2028, Tirmidzi no. 876; dishahihkan Tirmidzi',
      },
    ],
    lessons: [
      { id: 'Kehati-hatian Quraisy hanya memakai harta halal untuk Baitullah menunjukkan bahwa amal untuk Allah harus dari yang baik.', en: 'Quraysh’s care to use only lawful wealth for the House shows that what is offered to Allah must be pure.' },
      { id: 'Nabi ﷺ menunda perbaikan bangunan demi menjaga hati kaum yang baru masuk Islam; maslahat dan hikmah diperhatikan dalam dakwah.', en: 'The Prophet ﷺ postponed rebuilding to spare the feelings of new Muslims; wisdom guides how good is done.' },
    ],
    adab: [
      { id: 'Thawaf harus mengelilingi Hijr Ismail dari luar. Putaran yang memotong melewati bagian dalam Hijr tidak dihitung, karena belum mengelilingi seluruh Ka’bah.', en: 'Tawaf must go around the outside of the Hijr. A circuit that cuts through it does not count, since it does not go around the whole Ka’bah.' },
      { id: 'Hijr bukan makam Nabi Ismail atau Hajar; tidak ada dalil shahih tentang hal itu. Namanya terkait dengan sejarah bangunan Ka’bah.', en: 'The Hijr is not the grave of Isma’il or Hajar; there is no authentic evidence for that. Its name relates to the Ka’bah’s building history.' },
      { id: 'Masuk dan shalat di Hijr dibolehkan bila petugas membukanya dan tidak berdesakan; tidak perlu memaksakan diri.', en: 'Entering and praying in the Hijr is fine when guards open it and it is not crushing; do not force your way.' },
    ],
    insideMosque: true,
  },
  {
    id: 'multazam',
    city: 'makkah',
    name: { id: 'Multazam', en: 'al-Multazam' },
    arabic: 'الملتزم',
    coords: [21.42243, 39.82641],
    summary: { id: 'Bagian dinding Ka’bah antara Hajar Aswad dan pintu Ka’bah, tempat sebagian salaf menempelkan diri sambil berdoa.', en: 'The stretch of the Ka’bah wall between the Black Stone and the door, where some early Muslims clung while supplicating.' },
    history: [
      {
        id: 'Panjang Multazam hanya sekitar dua meter. Namanya berarti “tempat melekat”, karena sebagian sahabat dan tabi’in menempelkan dada, wajah, dan lengan ke dinding ini ketika berdoa.',
        en: 'The Multazam is only about two metres long. Its name means “the place clung to”, because some Companions and their students pressed their chest, face and arms to this wall while supplicating.',
      },
      {
        id: 'Amalan ini diriwayatkan dari Ibnu Abbas dan sahabat lainnya. Adapun riwayat bahwa Nabi ﷺ sendiri melakukannya (antara lain HR. Abu Dawud) diperselisihkan derajatnya; sebagian ulama melemahkannya, sebagian menguatkannya karena banyak jalurnya.',
        en: 'The practice is reported from Ibn Abbas and other Companions. Reports that the Prophet ﷺ himself did it (e.g. Abu Dawud) are disputed; some scholars weaken them, others strengthen them by their multiple chains.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada hadits shahih yang tegas menetapkan doa atau keutamaan khusus di Multazam. Berdoa di sana dibolehkan karena diamalkan sebagian salaf, tanpa meyakini kekhususan yang tidak berdalil.',
      en: 'No clearly authentic hadith sets a special dua or merit at the Multazam. Supplicating there is permissible as some early Muslims did, without claiming unproven special status.',
    },
    lessons: [{ id: 'Merendahkan diri di hadapan Allah dengan sungguh-sungguh dalam doa adalah inti dari amalan ini, bukan dinding yang disentuh.', en: 'The heart of this practice is humbling oneself before Allah in sincere supplication, not the wall that is touched.' }],
    adab: [
      { id: 'Area ini termasuk titik terpadat di sekitar Ka’bah. Bila tidak bisa mendekat tanpa berdesakan, berdoalah dari tempat lain; doa didengar Allah di mana pun.', en: 'This is one of the most crowded spots around the Ka’bah. If you cannot get close without crushing others, pray from elsewhere; Allah hears everywhere.' },
      { id: 'Jangan menarik-narik kiswah atau mengambil serpihan wewangiannya.', en: 'Do not pull at the kiswah or take scraps of its perfume.' },
    ],
    insideMosque: true,
  },
  {
    id: 'rukun-yamani',
    city: 'makkah',
    name: { id: 'Rukun Yamani', en: 'The Yemeni Corner (ar-Rukn al-Yamani)' },
    arabic: 'الركن اليماني',
    coords: [21.42232, 39.82617],
    summary: { id: 'Sudut Ka’bah yang menghadap Yaman; satu-satunya sudut selain Hajar Aswad yang disentuh Nabi ﷺ saat thawaf.', en: 'The corner of the Ka’bah facing Yemen; the only corner besides the Black Stone that the Prophet ﷺ touched in tawaf.' },
    history: [
      {
        id: 'Rukun Yamani dan sudut Hajar Aswad masih berdiri di atas fondasi Nabi Ibrahim, sedangkan dua sudut di sisi utara bergeser karena Hijr tidak dimasukkan ke dalam bangunan. Ibnu Umar memahami inilah sebab Nabi ﷺ tidak menyentuh dua sudut yang berdekatan dengan Hijr (HR. Bukhari no. 1583).',
        en: 'The Yemeni Corner and the Black Stone corner still stand on Ibrahim’s foundations, while the two northern corners shifted because the Hijr was left out. Ibn Umar understood this as the reason the Prophet ﷺ did not touch the two corners next to the Hijr (Bukhari 1583).',
      },
    ],
    virtues: [
      {
        text: { id: 'Ibnu Umar berkata: “Aku tidak pernah melihat Nabi ﷺ menyentuh bagian Ka’bah selain dua rukun yamani (Hajar Aswad dan Rukun Yamani).”', en: 'Ibn Umar said: “I never saw the Prophet ﷺ touch any part of the House except the two Yemeni corners.”' },
        ref: 'HR. Bukhari no. 1609, Muslim no. 1267',
      },
      {
        arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
        text: { id: 'Abdullah bin As-Sa’ib mendengar Nabi ﷺ membaca doa ini di antara Rukun Yamani dan Hajar Aswad: “Ya Rabb kami, berilah kami kebaikan di dunia dan di akhirat, dan lindungilah kami dari azab neraka.”', en: 'Abdullah ibn as-Sa’ib heard the Prophet ﷺ say between the Yemeni Corner and the Black Stone: “Our Lord, give us good in this world and in the Hereafter, and protect us from the punishment of the Fire.”' },
        ref: 'HR. Abu Dawud no. 1892; dihasankan Al-Albani (QS. Al-Baqarah: 201)',
      },
    ],
    lessons: [{ id: 'Ibadah mengikuti contoh: dua sudut disentuh, dua lainnya tidak, karena demikianlah yang dicontohkan Nabi ﷺ.', en: 'Worship follows the example: two corners are touched and two are not, because that is what the Prophet ﷺ did.' }],
    adab: [
      { id: 'Usaplah dengan tangan kanan bila mudah, tanpa menciumnya dan tanpa bertakbir khusus. Bila padat, lewati saja tanpa berisyarat, berbeda dengan Hajar Aswad.', en: 'Touch it with the right hand if easy, without kissing it or a special takbir. If crowded, simply pass on without pointing, unlike the Black Stone.' },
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
      {
        id: 'Pada masa Nabi ﷺ dan Abu Bakar, batu ini menempel di dinding Ka’bah. Umar bin Al-Khaththab kemudian menggesernya sedikit ke tempat sekarang agar tidak mengganggu orang yang thawaf, dan para sahabat tidak mengingkarinya (riwayat Al-Baihaqi dari Aisyah; dikuatkan Ibnu Hajar dalam Fathul Bari).',
        en: 'In the time of the Prophet ﷺ and Abu Bakr the stone stood against the Ka’bah wall. Umar later moved it slightly to its present place so it would not hinder tawaf, and the Companions did not object (al-Bayhaqi from Aisha; supported by Ibn Hajar in Fath al-Bari).',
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
    adab: [
      { id: 'Pendakian berat (±750 m); tidak disyariatkan shalat atau doa khusus di gua.', en: 'A demanding climb (±750 m); no special prayer or dua is prescribed in the cave.' },
      { id: 'Kisah sarang laba-laba dan burung merpati di mulut gua diperselisihkan dan dilemahkan banyak ahli hadits. Pegangan yang pasti adalah QS. At-Taubah: 40 dan hadits shahih bahwa Allah melindungi keduanya sehingga tidak terlihat.', en: 'The story of the spider’s web and the doves at the cave mouth is disputed and weakened by many hadith scholars. What is certain is 9:40 and the authentic hadith that Allah protected them so they were not seen.' },
    ],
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
    id: 'jamarat',
    city: 'makkah',
    name: { id: 'Jamarat', en: 'The Jamarat' },
    arabic: 'الجمرات',
    coords: [21.4211, 39.8723],
    summary: { id: 'Tiga tempat melontar di Mina: Jumrah Ula, Wustha, dan Aqabah, kini berada di jembatan bertingkat.', en: 'The three stoning sites in Mina — the Small, Middle and Aqabah pillars — now on a multi-level bridge.' },
    history: [
      {
        id: 'Pada haji wada’ (10 H) Rasulullah ﷺ melontar Jumrah Aqabah pada hari Nahr, lalu ketiga jumrah pada hari-hari tasyriq, dan bersabda, “Ambillah dariku manasik kalian” (HR. Muslim no. 1297).',
        en: 'At the Farewell Hajj (10 AH) the Prophet ﷺ stoned Jamrat al-Aqabah on the Day of Sacrifice, then all three on the days of Tashriq, saying, “Take your rites from me” (Muslim 1297).',
      },
      {
        id: 'Untuk keselamatan jutaan jamaah, tempat melontar kini dibangun sebagai jembatan bertingkat dengan tiang dinding memanjang. Bentuk bangunannya berubah, tetapi titik melontarnya tetap di lokasi manasik.',
        en: 'For the safety of millions, the sites are now a multi-level bridge with long wall-shaped pillars. The structure has changed, but the stoning points remain at the ritual locations.',
      },
    ],
    virtues: [
      {
        text: { id: 'Ibnu Umar melontar Jumrah Ula dengan tujuh kerikil sambil bertakbir pada setiap lontaran, lalu maju, menghadap kiblat, dan berdoa lama; demikian pula di Jumrah Wustha. Di Jumrah Aqabah ia melontar lalu pergi tanpa berhenti, dan berkata: “Begitulah aku melihat Nabi ﷺ melakukannya.”', en: 'Ibn Umar stoned the first Jamrah with seven pebbles, saying takbir with each, then stepped forward, faced the qiblah and supplicated at length; likewise at the middle one. At Aqabah he stoned and left without stopping, saying: “This is how I saw the Prophet ﷺ do it.”' },
        ref: 'HR. Bukhari no. 1751',
      },
    ],
    lessons: [
      { id: 'Melontar adalah ketaatan dan dzikir kepada Allah, bukan pelampiasan amarah. Yang dilontar adalah tempat ibadah, bukan setan yang berdiri di sana.', en: 'Stoning is obedience and remembrance of Allah, not venting anger. What is stoned is a ritual site, not a devil standing there.' },
      { id: 'Kesungguhan Nabi Ibrahim menaati perintah Allah menjadi teladan; syariat ini menghidupkan ketundukan itu.', en: 'Ibrahim’s wholehearted obedience is the model; this rite keeps that submission alive.' },
    ],
    adab: [
      { id: 'Gunakan kerikil kecil seukuran biji kacang (hashal khadzf) seperti yang dipakai Nabi ﷺ (HR. Muslim no. 1299). Jangan melempar sandal, batu besar, atau benda lain.', en: 'Use small pebbles the size of a chickpea, as the Prophet ﷺ did (Muslim 1299). Do not throw sandals, big stones or other objects.' },
      { id: 'Nabi ﷺ memperingatkan, “Jauhilah sikap berlebihan dalam agama” ketika memilihkan kerikil untuk melontar (HR. Nasa’i no. 3057, Ibnu Majah no. 3029).', en: 'The Prophet ﷺ warned, “Beware of excess in religion,” when choosing the pebbles (Nasa’i 3057, Ibn Majah 3029).' },
      { id: 'Kerikil boleh diambil dari Mina atau tempat lain di tanah haram; tidak wajib dari Muzdalifah.', en: 'Pebbles may be picked up in Mina or elsewhere in the Haram; they need not come from Muzdalifah.' },
      { id: 'Ikuti jadwal dan jalur yang ditetapkan petugas haji; banyak musibah di masa lalu terjadi karena desak-desakan di jalur ini.', en: 'Follow the schedules and routes set by Hajj officials; past tragedies here were caused by crowd crushes.' },
    ],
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
    id: 'masjid-jin',
    city: 'makkah',
    name: { id: 'Masjid Jin (Masjid Al-Haras)', en: 'Masjid al-Jinn (Masjid al-Haras)' },
    arabic: 'مسجد الجن',
    coords: [21.43344, 39.82894],
    summary: { id: 'Masjid di kawasan Al-Hajun dekat Ma’la, dikaitkan dengan peristiwa sekelompok jin mendengarkan Al-Qur’an lalu beriman.', en: 'A mosque in al-Hajun near al-Ma’la, linked to the event of a group of jinn listening to the Qur’an and believing.' },
    history: [
      {
        id: 'Al-Qur’an menceritakan sekelompok jin yang mendengar bacaan Nabi ﷺ, lalu kembali kepada kaumnya sebagai pemberi peringatan (QS. Al-Ahqaf: 29–32), dan surah Al-Jinn dibuka dengan kisah mereka (QS. Al-Jinn: 1–2).',
        en: 'The Qur’an tells of jinn who heard the Prophet ﷺ recite and returned to their people as warners (46:29–32), and Surah al-Jinn opens with their story (72:1–2).',
      },
      {
        id: 'Ibnu Mas’ud meriwayatkan bahwa utusan jin datang kepada Nabi ﷺ, lalu beliau pergi bersamanya dan membacakan Al-Qur’an kepada mereka (HR. Muslim no. 450). Dalam riwayat Bukhari, yang memberitahukan kehadiran mereka kepada beliau adalah sebatang pohon (HR. Bukhari no. 3859).',
        en: 'Ibn Mas’ud reported that a caller of the jinn came to the Prophet ﷺ, who went with him and recited the Qur’an to them (Muslim 450). In Bukhari, a tree informed him of their presence (Bukhari 3859).',
      },
      {
        id: 'Masjid ini juga disebut Masjid Al-Haras (penjaga), dan bangunannya didirikan jauh setelah masa Nabi ﷺ. Tidak ada dalil shahih bahwa bangunan ini berada tepat di titik pertemuan tersebut; ia penanda sejarah menurut tradisi penduduk Makkah.',
        en: 'It is also called Masjid al-Haras (of the guards), and its building dates from long after the Prophet ﷺ. There is no authentic evidence that it marks the exact spot; it is a historical marker according to local tradition.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada keutamaan khusus shalat di masjid ini; statusnya seperti masjid lain di Makkah.',
      en: 'There is no special merit in praying here; it is like any other mosque in Makkah.',
    },
    lessons: [
      { id: 'Al-Qur’an adalah petunjuk bagi manusia dan jin; jin yang mendengarnya dengan jujur langsung tunduk.', en: 'The Qur’an guides both humans and jinn; the jinn who listened sincerely submitted at once.' },
      { id: 'Dakwah Nabi ﷺ mencakup seluruh makhluk yang dibebani syariat.', en: 'The Prophet’s ﷺ mission covers every creature charged with the Shari’ah.' },
    ],
    adab: [
      { id: 'Shalat tahiyatul masjid seperti di masjid lain; jangan mengaitkan tempat ini dengan ritual “pengusir jin” atau amalan yang tidak berdalil.', en: 'Pray tahiyyat al-masjid as anywhere; do not link the place to “jinn-repelling” rituals or unproven practices.' },
    ],
  },
  {
    id: 'masjid-baiat-aqabah',
    city: 'makkah',
    name: { id: 'Masjid Baiat Aqabah (Masjid Al-Bai’ah)', en: 'Masjid al-Bay’ah (Aqabah)' },
    arabic: 'مسجد البيعة',
    coords: [21.424687, 39.8674858],
    summary: { id: 'Penanda tempat Baiat Aqabah pertama dan kedua, janji setia penduduk Yatsrib yang membuka jalan hijrah.', en: 'Marks the site of the first and second Pledges of Aqabah, by which the people of Yathrib opened the way for the Hijrah.' },
    history: [
      {
        id: 'Di musim haji tahun ke-11 kenabian, sebanyak dua belas laki-laki dari Aus dan Khazraj berbaiat kepada Nabi ﷺ di Aqabah, Mina. Setahun kemudian datang sekitar 73 laki-laki dan 2 perempuan yang berbaiat untuk melindungi beliau seperti melindungi keluarga sendiri (sirah).',
        en: 'In the Hajj season of the 11th year of prophethood, twelve men of Aws and Khazraj pledged to the Prophet ﷺ at Aqabah in Mina. A year later about 73 men and 2 women pledged to protect him as they protected their own families (sirah).',
      },
      {
        id: 'Ubadah bin Ash-Shamit, salah satu peserta, menuturkan isi baiat: tidak menyekutukan Allah, tidak mencuri, tidak berzina, tidak membunuh anak, tidak berdusta, dan tidak bermaksiat dalam perkara yang ma’ruf (HR. Bukhari no. 18, Muslim no. 1709).',
        en: 'Ubadah ibn as-Samit, one of those present, related its terms: not to associate partners with Allah, not to steal, commit adultery, kill children, fabricate lies, or disobey in what is right (Bukhari 18, Muslim 1709).',
      },
      {
        id: 'Masjid ini terletak dekat Jumrah Aqabah dan dibangun pada masa Khalifah Abbasiyah Abu Ja’far Al-Manshur sekitar 144 H (sejarawan).',
        en: 'The mosque lies near Jamrat al-Aqabah and was built under the Abbasid caliph Abu Ja’far al-Mansur around 144 AH (historians).',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada dalil keutamaan khusus shalat di masjid ini; nilainya ada pada sejarah baiat.',
      en: 'There is no evidence of special merit in praying here; its value lies in the history of the pledge.',
    },
    lessons: [
      { id: 'Dakwah yang sabar bertahun-tahun di musim haji akhirnya berbuah: sekelompok kecil penduduk Yatsrib menjadi pintu tegaknya masyarakat Islam di Madinah.', en: 'Years of patient da’wah in the Hajj seasons bore fruit: a small group from Yathrib opened the door to the Muslim community in Madinah.' },
      { id: 'Baiat dimulai dengan tauhid dan akhlak sebelum urusan lainnya.', en: 'The pledge began with tawhid and morals before anything else.' },
    ],
    adab: [
      { id: 'Masjid bisa dilihat dari jalan menuju Jamarat; bila dibuka, shalat seperti di masjid lain tanpa amalan khusus.', en: 'It can be seen from the road to the Jamarat; if open, pray as in any mosque without special rituals.' },
    ],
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
  {
    id: 'hudaibiyah',
    city: 'makkah',
    name: { id: 'Hudaibiyah (Asy-Syumaisi)', en: 'al-Hudaybiyah (ash-Shumaysi)' },
    arabic: 'الحديبية – الشميسي',
    coords: [21.44206, 39.62569],
    summary: { id: 'Tempat Perjanjian Hudaibiyah dan Baiat Ridwan tahun 6 H, di jalan lama Makkah–Jeddah; kini juga dipakai sebagai tempat ihram bagi yang berada di Makkah.', en: 'Site of the Treaty of Hudaybiyah and the Pledge of Ridwan in 6 AH, on the old Makkah–Jeddah road; also used to enter ihram by those in Makkah.' },
    history: [
      {
        id: 'Pada 6 H Rasulullah ﷺ berangkat umrah bersama sekitar 1.400 sahabat, namun Quraisy menghalangi mereka di Hudaibiyah. Ketika tersiar kabar Utsman bin Affan dibunuh, para sahabat berbaiat di bawah sebuah pohon untuk setia kepada beliau (Baiat Ridwan). Nabi ﷺ bersabda kepada mereka, “Kalian hari ini adalah sebaik-baik penduduk bumi” (HR. Bukhari no. 4154).',
        en: 'In 6 AH the Prophet ﷺ set out for Umrah with about 1,400 Companions, but Quraysh stopped them at Hudaybiyah. When word spread that Uthman had been killed, the Companions pledged loyalty under a tree (Bay’at ar-Ridwan). The Prophet ﷺ told them, “Today you are the best people on earth” (Bukhari 4154).',
      },
      {
        id: 'Allah memuji mereka: “Sungguh Allah telah ridha kepada orang-orang mukmin ketika mereka berjanji setia kepadamu di bawah pohon” (QS. Al-Fath: 18). Nabi ﷺ juga bersabda bahwa tidak seorang pun peserta baiat di bawah pohon itu akan masuk neraka, insya Allah (HR. Muslim no. 2496).',
        en: 'Allah praised them: “Allah was pleased with the believers when they pledged to you under the tree” (48:18). The Prophet ﷺ also said none of those who pledged under the tree would enter the Fire, if Allah wills (Muslim 2496).',
      },
      {
        id: 'Perjanjian damai disepakati: umrah ditunda ke tahun berikutnya dan gencatan senjata sepuluh tahun. Sebagian sahabat merasa syaratnya berat, lalu turun ayat, “Sungguh Kami telah memberimu kemenangan yang nyata” (QS. Al-Fath: 1). Dalam dua tahun, jumlah yang masuk Islam bertambah pesat hingga Fathu Makkah.',
        en: 'A peace treaty was agreed: Umrah postponed to the next year and a ten-year truce. Some Companions found the terms hard, then came the verse, “We have given you a clear victory” (48:1). Within two years many more embraced Islam, leading to the Conquest of Makkah.',
      },
      {
        id: 'Lokasinya kini dikenal sebagai Asy-Syumaisi, sekitar 20-an km di barat Masjidil Haram. Di sana ada sisa masjid lama dan masjid baru, dan batas tanah haram melintas di dekatnya.',
        en: 'The site is now known as ash-Shumaysi, some 20-odd km west of al-Masjid al-Haram. It has the ruins of an old mosque and a newer one, and the Haram boundary passes nearby.',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Tidak ada keutamaan khusus untuk tempatnya; pujian Allah ditujukan kepada para sahabat peserta baiat. Setahun kemudian para sahabat sendiri tidak lagi bersepakat di mana pohon itu berada, dan Ibnu Umar menyebutnya sebagai rahmat Allah (HR. Bukhari no. 2958). Umar bin Al-Khaththab memerintahkan pohon yang dikira pohon baiat ditebang ketika orang mulai mendatanginya untuk shalat (riwayat Ibnu Abi Syaibah; sanadnya dinilai shahih oleh Ibnu Hajar).',
      en: 'The place itself has no special merit; Allah’s praise is for the Companions who pledged. A year later the Companions themselves could not agree where the tree was, and Ibn Umar called this a mercy from Allah (Bukhari 2958). Umar ordered the supposed tree cut down when people began going there to pray (Ibn Abi Shaybah; chain graded sahih by Ibn Hajar).',
    },
    lessons: [
      { id: 'Yang tampak sebagai kekalahan bisa menjadi kemenangan besar bila diterima dengan taat kepada Allah dan Rasul-Nya.', en: 'What looks like defeat can be a great victory when met with obedience to Allah and His Messenger.' },
      { id: 'Sikap Umar menunjukkan kewaspadaan para sahabat agar tempat bersejarah tidak dikultuskan.', en: 'Umar’s action shows the Companions’ vigilance against venerating historical places.' },
    ],
    adab: [
      { id: 'Bagi yang sudah di Makkah dan ingin umrah lagi, Hudaibiyah termasuk tempat keluar ke tanah halal untuk berihram, sebagaimana Tan’im dan Ji’ranah. Ikuti arahan pembimbing tentang lokasi yang dipakai.', en: 'For those already in Makkah wishing to do Umrah, Hudaybiyah is one of the places outside the Haram to enter ihram, like at-Tan’im and al-Ji’ranah. Follow your guide on which one is used.' },
      { id: 'Jangan mencari-cari pohon atau batu tertentu untuk diusap atau dijadikan tempat shalat khusus.', en: 'Do not look for a particular tree or stone to touch or to pray at specially.' },
    ],
  },
  {
    id: 'jiranah',
    city: 'makkah',
    name: { id: 'Masjid Ji’ranah', en: 'al-Ji’ranah Mosque' },
    arabic: 'مسجد الجعرانة',
    coords: [21.56831, 39.95119],
    summary: { id: 'Tempat Nabi ﷺ membagi ghanimah Hunain lalu berihram umrah pada 8 H, sekitar 25 km di timur laut Masjidil Haram.', en: 'Where the Prophet ﷺ distributed the spoils of Hunayn and then entered ihram for Umrah in 8 AH, about 25 km north-east of al-Masjid al-Haram.' },
    history: [
      {
        id: 'Setelah Perang Hunain dan pengepungan Thaif, Rasulullah ﷺ singgah di Ji’ranah untuk membagi harta rampasan, kemudian berihram dari sana dan masuk Makkah untuk umrah pada malam hari. Anas menyebut umrah ini sebagai salah satu dari empat umrah beliau (HR. Bukhari no. 1778, Muslim no. 1253).',
        en: 'After Hunayn and the siege of Ta’if, the Prophet ﷺ stopped at al-Ji’ranah to distribute the spoils, then entered ihram there and went to Makkah for Umrah by night. Anas counted it among his four Umrahs (Bukhari 1778, Muslim 1253).',
      },
      {
        id: 'Di Ji’ranah pula seorang laki-laki berjubah yang memakai wewangian bertanya cara berumrah, lalu Nabi ﷺ memerintahkannya melepas jubah dan mencuci wewangian itu (HR. Bukhari no. 1536).',
        en: 'At al-Ji’ranah too, a man wearing a cloak and perfume asked how to perform Umrah, and the Prophet ﷺ told him to remove the cloak and wash off the perfume (Bukhari 1536).',
      },
    ],
    virtues: [],
    noVirtueNote: {
      id: 'Ji’ranah adalah tempat ihram bagi yang sudah berada di Makkah, bukan miqat utama jamaah dari luar dan tidak memiliki keutamaan shalat khusus. Bangunan masjidnya modern.',
      en: 'Al-Ji’ranah is a place to enter ihram for those already in Makkah, not the main miqat for arriving pilgrims, and has no special prayer merit. The mosque building is modern.',
    },
    lessons: [
      { id: 'Pembagian ghanimah di Ji’ranah mengajarkan bagaimana Nabi ﷺ melunakkan hati orang-orang yang baru masuk Islam.', en: 'The distribution of spoils at al-Ji’ranah shows how the Prophet ﷺ won over the hearts of new Muslims.' },
      { id: 'Kisah laki-laki berjubah menunjukkan bahwa kesalahan karena tidak tahu cukup diperbaiki dan diajari dengan lembut.', en: 'The story of the man in the cloak shows that mistakes made in ignorance are simply corrected and taught gently.' },
    ],
    adab: [
      { id: 'Berihram dari sini bila program umrah memakai Ji’ranah; mandi dan memakai pakaian ihram, lalu berniat dan bertalbiyah hingga Masjidil Haram.', en: 'Enter ihram here if your Umrah plan uses al-Ji’ranah; bathe, put on ihram, then make intention and say the talbiyah until al-Masjid al-Haram.' },
      { id: 'Tidak ada shalat khusus ihram; boleh berihram setelah shalat fardhu atau tahiyatul masjid.', en: 'There is no specific ihram prayer; you may enter ihram after an obligatory prayer or tahiyyat al-masjid.' },
    ],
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
      { id: 'Meski masih remaja ketika Nabi ﷺ wafat, Ibnu Abbas meriwayatkan sekitar 1.660 hadits, berkat kesungguhannya bertanya kepada para sahabat senior.', en: 'Though still a teenager when the Prophet ﷺ died, Ibn Abbas narrated about 1,660 hadiths thanks to his diligence in asking senior Companions.' },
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
      {
        id: 'Ahli sirah menyebutkan beliau berada di Thaif sekitar sepuluh hari, menemui tiga bersaudara pemuka Tsaqif (‘Abdu Yalil, Mas’ud, dan Habib) yang menolak dengan kasar, dan Zaid bin Haritsah terluka saat melindungi beliau dari lemparan batu (sirah).',
        en: 'Sirah writers say he stayed in Ta’if about ten days, met three brothers who led Thaqif (‘Abd Yalil, Mas’ud and Habib) who rejected him harshly, and Zayd ibn Harithah was injured shielding him from stones (sirah).',
      },
      {
        id: 'Doa yang masyhur sebagai “doa Thaif” (“Ya Allah, kepada-Mu aku mengadukan lemahnya kekuatanku…”) diriwayatkan Ibnu Ishaq dan Ath-Thabarani, namun sanadnya dilemahkan oleh para ahli hadits seperti Al-Albani. Maknanya baik, tetapi tidak dipastikan sebagai sabda Nabi ﷺ.',
        en: 'The famous “Ta’if supplication” (“O Allah, to You I complain of my weakness…”) is reported by Ibn Ishaq and at-Tabarani, but hadith scholars such as al-Albani weakened its chain. Its meaning is good, but it is not established as the Prophet’s ﷺ words.',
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
      { id: 'Kawasan Al-Hada terkenal dengan pemandangan Pegunungan Sarawat, udara sejuk, dan kereta gantung (telefrik) yang menghubungkan dataran bawah dan atas. Banyak kawanan babun liar di tepi jalan: jangan memberi makan atau mendekatinya.', en: 'The al-Hada area is known for its Sarawat mountain views, cool air and a cable car linking the lower and upper plains. Wild baboons gather by the road: do not feed or approach them.' },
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
  {
    text: {
      id: 'Keberkahan dicari dengan cara yang ditetapkan syariat: Al-Qur’an, shalat, dzikir, doa, sedekah, serta tempat dan waktu yang ditetapkan dalil seperti Masjidil Haram, Masjid Nabawi, dan air zamzam. Nilai sejarah suatu tempat tidak otomatis menjadikannya tempat ibadah khusus.',
      en: 'Blessing is sought through what the Shari’ah sets: the Qur’an, prayer, dhikr, dua, charity, and places and times proven by evidence such as the two Holy Mosques and Zamzam. Historical value does not make a place a special site of worship.',
    },
    ref: 'QS. Al-A’raf: 96',
  },
];

/** Tips praktis & kesalahan yang sering terjadi saat city tour (ditulis ulang dari berbagai rujukan). */
export interface TipGroup {
  id: string;
  title: Bi;
  items: { text: Bi; ref?: string }[];
}

export const ZIYARAH_TIPS: TipGroup[] = [
  {
    id: 'niat',
    title: { id: 'Memahami kedudukan city tour', en: 'What a city tour is (and isn’t)' },
    items: [
      {
        text: {
          id: 'City tour adalah sarana belajar sejarah, bukan bagian dari rukun, wajib, atau sunnah umrah. Umrah tetap sempurna tanpa city tour, dan city tour tidak menambah pahala umrah, kecuali pahala niat menuntut ilmu.',
          en: 'A city tour is a way to learn history, not a pillar, obligation or Sunnah of Umrah. Umrah is complete without it, and the tour adds no Umrah reward beyond the reward of seeking knowledge.',
        },
      },
      {
        text: {
          id: 'Luruskan niat: datang untuk mengenal perjuangan Nabi ﷺ dan mengambil pelajaran, bukan mencari berkah dari batu, gunung, atau bangunan.',
          en: 'Set your intention: come to learn the Prophet’s ﷺ struggle and draw lessons, not to seek blessing from stones, mountains or buildings.',
        },
        ref: 'HR. Bukhari no. 1, Muslim no. 1907',
      },
      {
        text: {
          id: 'Al-Qur’an mengajak berjalan di muka bumi untuk memperhatikan akibat umat terdahulu; ukuran keberhasilan kunjungan adalah pelajaran yang menetap di hati, bukan banyaknya tempat atau foto.',
          en: 'The Qur’an invites travel to reflect on the fate of earlier peoples; a visit succeeds by the lessons it leaves in the heart, not the number of places or photos.',
        },
        ref: 'QS. Ali ‘Imran: 137; QS. Yusuf: 111',
      },
    ],
  },
  {
    id: 'kesalahan',
    title: { id: 'Kesalahan yang sering terjadi', en: 'Common mistakes' },
    items: [
      {
        text: {
          id: 'Sibuk berfoto, membuat video, atau siaran langsung hingga lupa berdzikir dan mendengar penjelasan pembimbing. Waktu di Tanah Suci sangat berharga.',
          en: 'Being so busy with photos, videos or live streams that you forget dhikr and the guide’s explanation. Time in the Holy Land is precious.',
        },
        ref: '“Dua nikmat yang banyak manusia tertipu padanya: kesehatan dan waktu luang.” HR. Bukhari no. 6412',
      },
      {
        text: {
          id: 'Mengganggu jamaah lain: berbicara keras saat penjelasan, berhenti mendadak di jalur, mendorong demi posisi foto.',
          en: 'Disturbing others: talking loudly during explanations, stopping suddenly in walkways, pushing for a photo spot.',
        },
        ref: '“Muslim adalah orang yang kaum muslimin selamat dari lisan dan tangannya.” HR. Bukhari no. 10',
      },
      {
        text: {
          id: 'Membuang sampah sembarangan di bus, masjid, hotel, atau lokasi kunjungan.',
          en: 'Littering in buses, mosques, hotels or visited sites.',
        },
        ref: 'Menyingkirkan gangguan dari jalan termasuk cabang iman. HR. Muslim no. 35',
      },
      {
        text: {
          id: 'Menunda shalat karena jadwal tur. Jadwal kunjungan yang harus menyesuaikan waktu shalat, bukan sebaliknya.',
          en: 'Delaying prayer because of the tour schedule. The schedule must fit the prayer times, not the other way round.',
        },
        ref: 'QS. An-Nisa’: 103; “Amal yang paling dicintai Allah: shalat pada waktunya.” HR. Bukhari no. 527',
      },
      {
        text: {
          id: 'Mengusap dinding, mengambil tanah atau kerikil sebagai jimat, atau meyakini doa di suatu titik dijamin terkabul padahal tidak ada dalilnya.',
          en: 'Wiping walls, taking soil or pebbles as charms, or believing prayer at a certain spot is surely answered without evidence.',
        },
        ref: 'HR. Bukhari no. 2697, Muslim no. 1718',
      },
    ],
  },
  {
    id: 'tips',
    title: { id: 'Tips praktis', en: 'Practical tips' },
    items: [
      { text: { id: 'Sebelum berangkat: cukup istirahat, pakai pakaian nyaman yang menutup aurat, bawa air minum, obat pribadi, dan alas kaki cadangan.', en: 'Before leaving: rest well, wear comfortable modest clothes, bring water, personal medicine and spare footwear.' } },
      { text: { id: 'Selama perjalanan: catat titik kumpul dan nomor pembimbing, jangan terpisah dari rombongan, dan dahulukan jamaah lansia.', en: 'On the way: note the meeting point and guide’s number, stay with the group and look after elderly pilgrims.' } },
      { text: { id: 'Di Masjidil Haram dan Masjid Nabawi: datang sebelum waktu shalat, simpan alas kaki di tas kecil, dan tentukan titik temu bila terpisah.', en: 'At the two Holy Mosques: arrive before prayer time, keep footwear in a small bag and agree a meeting point in case you get separated.' } },
      { text: { id: 'Setelah kunjungan: renungkan pelajarannya dan jadikan bekal memperbaiki amal sepulang ke tanah air.', en: 'After the visit: reflect on the lessons and carry them home to improve your deeds.' } },
    ],
  },
  {
    id: 'belanja',
    title: { id: 'Adab berbelanja oleh-oleh', en: 'Shopping etiquette' },
    items: [
      {
        text: {
          id: 'Penjual dan pembeli yang jujur dan menjelaskan kondisi barang akan diberkahi jual belinya; yang menyembunyikan cacat dan berdusta, berkahnya dihapus.',
          en: 'When buyer and seller are honest and transparent, their trade is blessed; when they hide defects and lie, its blessing is erased.',
        },
        ref: 'HR. Bukhari no. 2079, Muslim no. 1532',
      },
      { text: { id: 'Bandingkan harga di beberapa toko, tawar dengan sopan, periksa keaslian kurma dan minyak wangi, dan hindari belanja berlebihan.', en: 'Compare prices, bargain politely, check the authenticity of dates and perfume, and avoid overspending.' } },
      { text: { id: 'Minyak wangi di sekitar Masjid Nabawi umumnya atar tanpa alkohol; tetap ingat bahwa wewangian dilarang dipakai setelah berniat ihram.', en: 'Perfume near the Prophet’s Mosque is mostly alcohol-free attar; remember that scent is forbidden once you have entered ihram.' } },
    ],
  },
];
