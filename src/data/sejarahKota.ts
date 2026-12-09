/**
 * Sejarah Kota Makkah, Madinah & Thaif.
 *
 * Sumber: Al-Qur'an; hadits shahih (Shahih Bukhari & Muslim, dan hadits Sunan yang
 * dishahihkan para ulama hadits); kitab sirah dan sejarah yang menjadi rujukan
 * (Sirah Ibnu Hisyam, Ar-Rahiq Al-Makhtum karya Shafiyurrahman Al-Mubarakfuri,
 * Akhbar Makkah karya Al-Azraqi, Wafa' Al-Wafa karya As-Samhudi, Siyar A'lam An-Nubala' karya Adz-Dzahabi).
 * Peristiwa yang hanya dikenal dari kitab sirah/sejarah ditandai "(sirah)" atau
 * "(sejarawan)"; angka tahun Masehi bersifat perkiraan.
 * Nomor hadits mengikuti penomoran umum (Fath Al-Bari untuk Bukhari,
 * Fu'ad 'Abdul Baqi untuk Muslim).
 */
import type { ZCity } from '../lib/zcity';

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'dalil'; arabic?: string; text: string; ref: string };

export interface Bab {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  blocks: Block[];
  lessons: string[];
}

export interface CityHistory {
  city: ZCity;
  title: string;
  arabic: string;
  intro: string;
  babs: Bab[];
}

const MAKKAH: CityHistory = {
  city: 'makkah',
  title: 'Sejarah Kota Makkah',
  arabic: 'مكة المكرمة',
  intro:
    'Makkah adalah negeri yang Allah muliakan sejak penciptaan langit dan bumi, tempat Baitullah pertama, tanah kelahiran Rasulullah ﷺ, dan kiblat seluruh kaum muslimin.',
  babs: [
    {
      id: 'ibrahim',
      title: 'Lembah Tanpa Tanaman: Ibrahim, Hajar & Ismail',
      subtitle: 'Awal mula kehidupan di lembah Makkah',
      period: 'Masa Nabi Ibrahim ‘alaihissalam',
      blocks: [
        {
          t: 'p',
          text: 'Ribuan tahun sebelum diutusnya Nabi Muhammad ﷺ, lembah Makkah adalah lembah kering di antara pegunungan batu, tanpa air dan tanpa penghuni. Atas perintah Allah, Nabi Ibrahim ‘alaihissalam membawa istrinya Hajar dan putranya yang masih menyusu, Ismail, lalu meninggalkan keduanya di dekat tempat Baitullah kelak berdiri, dengan bekal sekantong kurma dan sewadah air.',
        },
        {
          t: 'p',
          text: 'Hajar bertanya, “Apakah Allah yang memerintahkanmu melakukan ini?” Ibrahim menjawab, “Ya.” Hajar pun berkata, “Kalau begitu, Dia tidak akan menelantarkan kami.” (HR. Bukhari no. 3364)',
        },
        {
          t: 'dalil',
          arabic:
            'رَبَّنَا إِنِّي أَسْكَنْتُ مِنْ ذُرِّيَّتِي بِوَادٍ غَيْرِ ذِي زَرْعٍ عِنْدَ بَيْتِكَ الْمُحَرَّمِ رَبَّنَا لِيُقِيمُوا الصَّلَاةَ فَاجْعَلْ أَفْئِدَةً مِنَ النَّاسِ تَهْوِي إِلَيْهِمْ وَارْزُقْهُمْ مِنَ الثَّمَرَاتِ لَعَلَّهُمْ يَشْكُرُونَ',
          text: '“Ya Tuhan kami, sesungguhnya aku telah menempatkan sebagian keturunanku di lembah yang tidak mempunyai tanam-tanaman, di dekat rumah-Mu yang dihormati. Ya Tuhan kami, agar mereka mendirikan shalat, maka jadikanlah hati sebagian manusia cenderung kepada mereka dan berilah mereka rezeki dari buah-buahan, mudah-mudahan mereka bersyukur.”',
          ref: 'QS. Ibrahim: 37',
        },
        {
          t: 'h',
          text: 'Mata air Zamzam',
        },
        {
          t: 'p',
          text: 'Ketika bekal habis, Hajar berlari-lari kecil tujuh kali antara bukit Shafa dan Marwah mencari air atau orang yang lewat. Lalu malaikat Jibril menggali tanah dengan tumitnya (atau sayapnya) hingga memancarlah air Zamzam. Rasulullah ﷺ bersabda, “Karena itulah manusia melakukan sa’i di antara keduanya.” (HR. Bukhari no. 3364)',
        },
        {
          t: 'p',
          text: 'Air itu menarik kabilah Jurhum dari Yaman yang melintas. Mereka meminta izin kepada Hajar untuk tinggal di dekat air tersebut, dan Hajar mengizinkan dengan syarat mereka tidak memiliki hak atas airnya. Ismail tumbuh besar di tengah mereka, belajar bahasa Arab dari mereka, lalu menikah dengan wanita dari kabilah itu (HR. Bukhari no. 3364).',
        },
      ],
      lessons: [
        'Tawakal sejati: Hajar yakin Allah tidak menelantarkan orang yang menaati perintah-Nya.',
        'Doa Nabi Ibrahim dikabulkan: Makkah menjadi negeri yang dirindukan dan rezekinya datang dari segala penjuru.',
        'Usaha seorang ibu diabadikan Allah menjadi ibadah sa’i bagi seluruh umat.',
      ],
    },
    {
      id: 'kabah',
      title: 'Pembangunan Ka’bah & Kemuliaan Tanah Haram',
      subtitle: 'Rumah ibadah pertama di muka bumi',
      period: 'Masa Nabi Ibrahim & Ismail',
      blocks: [
        {
          t: 'p',
          text: 'Setelah Ismail dewasa, Allah memerintahkan Ibrahim membangun Baitullah. Ismail mengangkut batu dan Ibrahim menyusunnya; ketika bangunan meninggi, Ibrahim berdiri di atas sebuah batu, yaitu Maqam Ibrahim, sambil keduanya berdoa agar amal mereka diterima (HR. Bukhari no. 3364).',
        },
        {
          t: 'dalil',
          arabic: 'وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ',
          text: '“Dan (ingatlah) ketika Ibrahim meninggikan fondasi Baitullah bersama Ismail (seraya berdoa): Ya Tuhan kami, terimalah (amal) dari kami. Sungguh, Engkaulah Yang Maha Mendengar, Maha Mengetahui.”',
          ref: 'QS. Al-Baqarah: 127',
        },
        {
          t: 'p',
          text: 'Abu Dzarr bertanya kepada Rasulullah ﷺ tentang masjid yang pertama kali dibangun di bumi. Beliau menjawab, “Masjidil Haram,” kemudian Masjidil Aqsha, dan jarak antara keduanya empat puluh tahun (HR. Bukhari no. 3366, Muslim no. 520).',
        },
        {
          t: 'dalil',
          arabic: 'وَأَذِّنْ فِي النَّاسِ بِالْحَجِّ يَأْتُوكَ رِجَالًا وَعَلَىٰ كُلِّ ضَامِرٍ يَأْتِينَ مِنْ كُلِّ فَجٍّ عَمِيقٍ',
          text: '“Dan serulah manusia untuk mengerjakan haji, niscaya mereka akan datang kepadamu dengan berjalan kaki dan mengendarai setiap unta yang kurus, yang datang dari segenap penjuru yang jauh.”',
          ref: 'QS. Al-Hajj: 27',
        },
        { t: 'h', text: 'Tanah Haram sejak penciptaan' },
        {
          t: 'dalil',
          arabic: 'إِنَّ هَذَا الْبَلَدَ حَرَّمَهُ اللَّهُ يَوْمَ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ، فَهُوَ حَرَامٌ بِحُرْمَةِ اللَّهِ إِلَى يَوْمِ الْقِيَامَةِ',
          text: '“Sesungguhnya negeri ini telah Allah haramkan (muliakan) sejak hari Dia menciptakan langit dan bumi. Ia haram dengan kemuliaan dari Allah hingga hari kiamat.” Di dalamnya tidak boleh ditebang pohonnya, diburu binatangnya, dan diambil barang temuannya kecuali untuk diumumkan.',
          ref: 'HR. Bukhari no. 1834, Muslim no. 1353',
        },
        { t: 'h', text: 'Nama-nama Makkah dalam Al-Qur’an' },
        {
          t: 'p',
          text: 'Makkah (QS. Al-Fath: 24), Bakkah (QS. Ali ‘Imran: 96), Ummul Qura — induk negeri-negeri (QS. Al-An’am: 92; Asy-Syura: 7), Al-Balad Al-Amin — negeri yang aman (QS. At-Tin: 3), dan Al-Balad — negeri ini (QS. Al-Balad: 1).',
        },
      ],
      lessons: [
        'Ka’bah dibangun di atas tauhid oleh dua nabi; kemuliaannya karena Allah, bukan karena batunya.',
        'Amal sebesar apa pun disertai doa agar diterima, bukan rasa bangga.',
        'Kesucian Tanah Haram wajib dijaga: tidak berbuat zalim, merusak, atau menyakiti di dalamnya.',
      ],
    },
    {
      id: 'jahiliyah',
      title: 'Makkah di Masa Jahiliyah',
      subtitle: 'Ketika tauhid Ibrahim berganti penyembahan berhala',
      period: '± abad ke-3 – 570 M',
      blocks: [
        {
          t: 'p',
          text: 'Seiring berjalannya waktu, keturunan Ismail dan kabilah-kabilah Arab menyimpang dari ajaran Ibrahim. Kepemimpinan Makkah berpindah dari Jurhum ke kabilah Khuza’ah (sejarawan).',
        },
        {
          t: 'dalil',
          arabic: 'رَأَيْتُ عَمْرَو بْنَ عَامِرٍ الْخُزَاعِيَّ يَجُرُّ قُصْبَهُ فِي النَّارِ، وَكَانَ أَوَّلَ مَنْ سَيَّبَ السَّوَائِبَ',
          text: 'Rasulullah ﷺ bersabda: “Aku melihat ‘Amr bin ‘Amir Al-Khuza’i menyeret ususnya di neraka. Dialah orang pertama yang mengadakan sa’ibah (hewan yang dilepas untuk berhala).” Para sejarawan menyebutnya (‘Amr bin Luhay) sebagai orang yang memasukkan penyembahan berhala ke Makkah.',
          ref: 'HR. Bukhari no. 3521, Muslim no. 2856',
        },
        {
          t: 'p',
          text: 'Kemudian Qushay bin Kilab, kakek keempat Rasulullah ﷺ, menyatukan suku-suku Quraisy dan mengambil alih urusan Ka’bah: memegang kunci (hijabah), menyediakan air bagi jamaah haji (siqayah), menjamu mereka (rifadah), dan mendirikan Darun Nadwah sebagai balai musyawarah (sirah Ibnu Hisyam).',
        },
        {
          t: 'p',
          text: 'Quraisy menjadi pedagang besar dengan dua perjalanan dagang: ke Yaman di musim dingin dan ke Syam di musim panas, dalam keadaan aman karena kehormatan Tanah Haram (QS. Quraisy: 1–4). Mereka masih mengerjakan sebagian manasik haji, tetapi mencampurinya dengan kesyirikan dan perubahan; misalnya Quraisy tidak wukuf di Arafah melainkan berhenti di Muzdalifah, hingga Islam meluruskannya (HR. Bukhari no. 4520, Muslim no. 1219; QS. Al-Baqarah: 199).',
        },
        { t: 'h', text: 'Tahun Gajah' },
        {
          t: 'p',
          text: 'Abrahah, penguasa Yaman, datang dengan pasukan bergajah untuk menghancurkan Ka’bah. Allah membinasakan mereka dengan mengirimkan burung-burung Ababil yang melempari mereka dengan batu dari tanah yang terbakar (QS. Al-Fil: 1–5). Peristiwa ini terjadi pada tahun kelahiran Rasulullah ﷺ, sekitar 570 M (sirah).',
        },
      ],
      lessons: [
        'Kesyirikan masuk sedikit demi sedikit; menjaga kemurnian tauhid adalah tugas setiap generasi.',
        'Allah sendiri yang menjaga rumah-Nya, sebagaimana Dia menjaganya dari pasukan gajah.',
        'Nikmat keamanan dan rezeki wajib disyukuri dengan beribadah kepada “Rabb rumah ini” (QS. Quraisy: 3–4).',
      ],
    },
    {
      id: 'kelahiran',
      title: 'Kelahiran & Masa Muda Rasulullah ﷺ',
      subtitle: 'Al-Amin, pemuda terpercaya Makkah',
      period: '± 570 – 610 M',
      blocks: [
        {
          t: 'p',
          text: 'Muhammad ﷺ lahir di Makkah pada hari Senin, di tahun Gajah (HR. Muslim no. 1162 tentang hari Senin; tahun Gajah menurut kesepakatan ahli sirah). Ayahnya, Abdullah, wafat sebelum beliau lahir; ibunya, Aminah, wafat ketika beliau berusia enam tahun. Beliau diasuh kakeknya, Abdul Muththalib, lalu pamannya, Abu Thalib (sirah).',
        },
        {
          t: 'p',
          text: 'Di masa mudanya beliau menggembala kambing milik penduduk Makkah dengan upah beberapa qirath (HR. Bukhari no. 2262), kemudian berdagang. Kejujurannya membuat penduduk Makkah menjulukinya Al-Amin (yang terpercaya). Pada usia 25 tahun beliau menikah dengan Khadijah binti Khuwailid (sirah).',
        },
        { t: 'h', text: 'Renovasi Ka’bah' },
        {
          t: 'p',
          text: 'Ketika beliau berusia 35 tahun, Quraisy membangun ulang Ka’bah. Rasulullah ﷺ ikut mengangkut batu bersama pamannya, Al-Abbas (HR. Bukhari no. 1582). Karena dana yang halal tidak mencukupi, Quraisy memperpendek bangunannya sehingga sebagian area (Hijr Ismail) berada di luar Ka’bah (HR. Bukhari no. 1586, Muslim no. 1333).',
        },
        {
          t: 'p',
          text: 'Saat suku-suku berselisih tentang siapa yang berhak meletakkan Hajar Aswad, mereka sepakat menyerahkannya kepada orang pertama yang masuk masjid, dan ternyata dialah Muhammad ﷺ. Beliau meletakkan batu itu di atas kain, meminta setiap pemimpin suku memegang ujungnya, lalu beliau sendiri meletakkannya di tempatnya (HR. Ahmad, dinilai hasan; juga dalam sirah Ibnu Hisyam).',
        },
      ],
      lessons: [
        'Akhlak mulia dan kejujuran adalah modal dakwah sebelum wahyu turun.',
        'Kebijaksanaan meredam perselisihan dengan melibatkan semua pihak.',
        'Bekerja dengan tangan sendiri, seperti menggembala, adalah kebiasaan para nabi.',
      ],
    },
    {
      id: 'dakwah',
      title: 'Turunnya Wahyu & 13 Tahun Dakwah di Makkah',
      subtitle: 'Dari Gua Hira hingga hijrah',
      period: '± 610 – 622 M',
      blocks: [
        {
          t: 'p',
          text: 'Pada usia 40 tahun, ketika menyendiri di Gua Hira, beliau didatangi Jibril membawa wahyu pertama: “Iqra’ bismi rabbikal ladzi khalaq” (HR. Bukhari no. 3, Muslim no. 160). Khadijah adalah orang pertama yang beriman, disusul Abu Bakar, Ali, dan Zaid bin Haritsah (sirah).',
        },
        {
          t: 'p',
          text: 'Setelah sekitar tiga tahun berdakwah secara diam-diam, turun perintah: “Berilah peringatan kepada kerabat-kerabatmu yang terdekat” (QS. Asy-Syu’ara: 214). Rasulullah ﷺ naik ke bukit Shafa dan menyeru kabilah-kabilah Quraisy (HR. Bukhari no. 4770).',
        },
        { t: 'h', text: 'Ujian dan kesabaran' },
        {
          t: 'p',
          text: 'Kaum muslimin yang lemah disiksa, di antaranya Bilal bin Rabah, keluarga Yasir, dan Khabbab. Sumayyah, ibunda ‘Ammar, gugur sebagai syahidah pertama dalam Islam (sirah). Sebagian sahabat berhijrah ke Habasyah (Ethiopia) untuk menyelamatkan agama mereka. Quraisy kemudian memboikot Bani Hasyim dan Bani Muththalib di lembah (Syi’b) Abi Thalib selama sekitar tiga tahun (HR. Bukhari no. 1590 menyebut perjanjian boikot itu; rincian dalam sirah).',
        },
        {
          t: 'p',
          text: 'Setelah boikot berakhir, wafat Abu Thalib dan Khadijah, sehingga tahun itu dikenal sebagai ‘Amul Huzni (tahun kesedihan) (sirah). Allah menghibur Rasul-Nya dengan peristiwa Isra’ dari Masjidil Haram ke Masjidil Aqsha (QS. Al-Isra’: 1) dan Mi’raj ke langit, saat diwajibkannya shalat lima waktu (HR. Bukhari no. 349, Muslim no. 162).',
        },
        { t: 'h', text: 'Makar Quraisy dan perpisahan' },
        {
          t: 'dalil',
          arabic: 'وَإِذْ يَمْكُرُ بِكَ الَّذِينَ كَفَرُوا لِيُثْبِتُوكَ أَوْ يَقْتُلُوكَ أَوْ يُخْرِجُوكَ ۚ وَيَمْكُرُونَ وَيَمْكُرُ اللَّهُ ۖ وَاللَّهُ خَيْرُ الْمَاكِرِينَ',
          text: '“Dan (ingatlah) ketika orang-orang kafir memikirkan tipu daya terhadapmu untuk menangkap, membunuh, atau mengusirmu. Mereka membuat tipu daya dan Allah menggagalkan tipu daya itu. Allah adalah sebaik-baik pembalas tipu daya.”',
          ref: 'QS. Al-Anfal: 30',
        },
        {
          t: 'dalil',
          arabic: 'وَاللَّهِ إِنَّكِ لَخَيْرُ أَرْضِ اللَّهِ، وَأَحَبُّ أَرْضِ اللَّهِ إِلَى اللَّهِ، وَلَوْلَا أَنِّي أُخْرِجْتُ مِنْكِ مَا خَرَجْتُ',
          text: 'Rasulullah ﷺ berdiri di Hazwarah (pasar Makkah) dan bersabda: “Demi Allah, sungguh engkau adalah bumi Allah yang terbaik dan yang paling dicintai Allah. Seandainya aku tidak diusir darimu, aku tidak akan keluar.”',
          ref: 'HR. At-Tirmidzi no. 3925, Ibnu Majah no. 3108 (shahih)',
        },
      ],
      lessons: [
        'Dakwah dimulai dari tauhid dan dijalankan bertahap dengan hikmah.',
        'Kesabaran para sahabat menghadapi siksaan menunjukkan mahalnya iman.',
        'Shalat diwajibkan langsung di langit: tanda betapa agungnya kedudukannya.',
        'Cinta kepada tanah air yang dimuliakan Allah tidak bertentangan dengan mendahulukan agama.',
      ],
    },
    {
      id: 'fathu-makkah',
      title: 'Perjanjian Hudaibiyah hingga Fathu Makkah',
      subtitle: 'Makkah kembali kepada tauhid',
      period: '6 – 10 H (628 – 632 M)',
      blocks: [
        {
          t: 'p',
          text: 'Pada tahun 6 H Rasulullah ﷺ berangkat untuk umrah bersama sekitar 1.400–1.500 sahabat (jumlahnya berbeda dalam riwayat-riwayat shahih), namun dihalangi Quraisy di Hudaibiyah. Terjadilah perjanjian damai yang secara lahir tampak merugikan kaum muslimin, tetapi Allah menyebutnya “kemenangan yang nyata” (QS. Al-Fath: 1; HR. Bukhari no. 2731–2732). Tahun berikutnya mereka menunaikan umrah qadha’.',
        },
        {
          t: 'p',
          text: 'Ketika sekutu Quraisy (Bani Bakr) menyerang Khuza’ah yang menjadi sekutu kaum muslimin, perjanjian itu batal. Pada Ramadhan 8 H Rasulullah ﷺ bergerak dengan sekitar 10.000 pasukan (HR. Bukhari no. 4276) dan memasuki Makkah hampir tanpa pertumpahan darah. Beliau mengumumkan jaminan keamanan: siapa yang masuk rumah Abu Sufyan, menutup pintunya, atau masuk Masjidil Haram, ia aman (HR. Muslim no. 1780).',
        },
        {
          t: 'dalil',
          arabic: 'جَاءَ الْحَقُّ وَزَهَقَ الْبَاطِلُ ۚ إِنَّ الْبَاطِلَ كَانَ زَهُوقًا',
          text: 'Rasulullah ﷺ memasuki Masjidil Haram yang dikelilingi 360 berhala, lalu menusuknya dengan tongkat sambil membaca: “Kebenaran telah datang dan kebatilan telah lenyap. Sungguh, kebatilan itu pasti lenyap.”',
          ref: 'QS. Al-Isra’: 81; HR. Bukhari no. 4287, Muslim no. 1781',
        },
        {
          t: 'p',
          text: 'Pada tahun 9 H Abu Bakar memimpin haji dan diumumkan bahwa setelah tahun itu orang musyrik tidak boleh lagi berhaji dan tidak boleh thawaf tanpa busana (HR. Bukhari no. 369, Muslim no. 1347). Pada tahun 10 H Rasulullah ﷺ menunaikan haji wada’ dan mengajarkan manasik kepada umat (HR. Muslim no. 1218). Di Arafah turun ayat: “Pada hari ini telah Aku sempurnakan agamamu” (QS. Al-Ma’idah: 3; HR. Bukhari no. 45, Muslim no. 3017).',
        },
      ],
      lessons: [
        'Kesabaran dan kepatuhan pada perjanjian membuka jalan kemenangan yang lebih besar.',
        'Kemenangan disikapi dengan tawadhu’ dan pemaafan, bukan balas dendam.',
        'Tujuan utama Fathu Makkah adalah membersihkan Baitullah dari kesyirikan.',
      ],
    },
    {
      id: 'sepanjang-sejarah',
      title: 'Makkah Sepanjang Sejarah Islam hingga Kini',
      subtitle: 'Perluasan Masjidil Haram dari masa ke masa',
      period: '11 H – sekarang',
      blocks: [
        {
          t: 'p',
          text: 'Umar bin Al-Khaththab memperluas area sekitar Ka’bah dengan membeli rumah-rumah di sekelilingnya dan membuat dinding pembatas (sekitar 17 H); Utsman bin Affan memperluasnya lagi (sekitar 26 H) (Akhbar Makkah, Al-Azraqi).',
        },
        {
          t: 'p',
          text: 'Rasulullah ﷺ pernah menyampaikan keinginan membangun Ka’bah di atas fondasi Ibrahim, seandainya kaumnya tidak baru saja meninggalkan masa jahiliyah. Abdullah bin Az-Zubair kemudian membangunnya sesuai keinginan itu; lalu atas perintah Abdul Malik bin Marwan, Al-Hajjaj mengembalikannya ke bentuk bangunan Quraisy yang bertahan hingga kini (HR. Muslim no. 1333).',
        },
        {
          t: 'p',
          text: 'Para khalifah dan penguasa setelahnya, dari masa Umayyah, Abbasiyah, Mamluk, hingga Utsmaniyah, terus memperluas dan memperindah masjid. Di masa Kerajaan Arab Saudi dilakukan perluasan terbesar dalam sejarah secara bertahap sejak dekade 1950-an hingga sekarang, termasuk perluasan Raja Fahd dan perluasan Raja Abdullah, sehingga masjid kini menampung jutaan jamaah (sejarawan).',
        },
        { t: 'h', text: 'Makkah dan akhir zaman' },
        {
          t: 'dalil',
          text: 'Rasulullah ﷺ mengabarkan bahwa tidak ada satu negeri pun yang tidak dimasuki Dajjal kecuali Makkah dan Madinah; di setiap jalan masuknya ada malaikat yang berbaris menjaganya.',
          ref: 'HR. Bukhari no. 1881, Muslim no. 2943',
        },
      ],
      lessons: [
        'Melayani tamu-tamu Allah adalah kemuliaan yang dijaga setiap generasi pemimpin muslim.',
        'Bentuk bangunan boleh berubah; yang tetap adalah tauhid dan manasik yang diajarkan Rasul ﷺ.',
        'Penjagaan Allah atas Makkah berlangsung hingga akhir zaman.',
      ],
    },
  ],
};

const MADINAH: CityHistory = {
  city: 'madinah',
  title: 'Sejarah Kota Madinah',
  arabic: 'المدينة المنورة',
  intro:
    'Madinah adalah kota hijrah Rasulullah ﷺ, tempat berdirinya masyarakat Islam pertama, ibu kota para khalifah, dan tempat beliau dimakamkan.',
  babs: [
    {
      id: 'yatsrib',
      title: 'Madinah Sebelum Islam: Yatsrib',
      subtitle: 'Kota oasis yang terpecah oleh permusuhan',
      period: 'Sebelum 622 M',
      blocks: [
        {
          t: 'p',
          text: 'Sebelum hijrah, kota ini bernama Yatsrib: oasis subur penuh kebun kurma dan sumur, diapit dua padang batu hitam vulkanik (harrah). Rasulullah ﷺ pernah bersabda kepada para sahabat di Makkah, “Telah diperlihatkan kepadaku negeri hijrah kalian: negeri berkebun kurma di antara dua harrah” (HR. Bukhari no. 3905).',
        },
        {
          t: 'p',
          text: 'Penduduknya terdiri dari dua kabilah Arab besar, Aus dan Khazraj, serta beberapa kabilah Yahudi, di antaranya Bani Qainuqa’, Bani Nadhir, dan Bani Quraizhah (sirah). Aus dan Khazraj berperang bertahun-tahun; perang terakhir mereka, Perang Bu’ats, terjadi beberapa tahun sebelum hijrah. Aisyah berkata, “Hari Bu’ats adalah hari yang Allah persiapkan untuk Rasul-Nya,” karena peperangan itu membuat mereka siap menerima Islam (HR. Bukhari no. 3777).',
        },
        { t: 'h', text: 'Dari Yatsrib menjadi Thabah dan Al-Madinah' },
        {
          t: 'dalil',
          arabic: 'إِنَّ اللَّهَ تَعَالَى سَمَّى الْمَدِينَةَ طَابَةَ',
          text: '“Sesungguhnya Allah Ta’ala menamai Madinah dengan Thabah (yang baik).”',
          ref: 'HR. Muslim no. 1385',
        },
        {
          t: 'p',
          text: 'Rasulullah ﷺ juga bersabda tentang orang-orang yang tetap menyebutnya Yatsrib: “Mereka menyebutnya Yatsrib, padahal ia adalah Al-Madinah” (HR. Bukhari no. 1871). Nama Yatsrib dalam Al-Qur’an hanya muncul sebagai ucapan orang-orang munafik (QS. Al-Ahzab: 13).',
        },
      ],
      lessons: [
        'Allah menyiapkan suatu kaum untuk menerima kebenaran, bahkan melalui pengalaman pahit.',
        'Nama yang baik dianjurkan; Rasulullah ﷺ mengganti nama yang kurang baik.',
      ],
    },
    {
      id: 'hijrah',
      title: 'Bai’at Aqabah & Hijrah Rasulullah ﷺ',
      subtitle: 'Kedatangan yang disambut penuh kegembiraan',
      period: '621 – 622 M (1 H)',
      blocks: [
        {
          t: 'p',
          text: 'Pada musim haji, beberapa orang Khazraj bertemu Rasulullah ﷺ di Makkah dan masuk Islam. Tahun berikutnya dua belas orang membai’at beliau di Aqabah (Mina) untuk tidak berbuat syirik, mencuri, berzina, membunuh anak, dan berdusta (HR. Bukhari no. 18). Rasulullah ﷺ mengutus Mush’ab bin ‘Umair untuk mengajarkan Al-Qur’an kepada mereka, disusul Ibnu Ummi Maktum (HR. Bukhari no. 3925).',
        },
        {
          t: 'p',
          text: 'Pada tahun berikutnya lebih dari tujuh puluh orang Anshar membai’at beliau di Aqabah untuk membela beliau sebagaimana mereka membela keluarga sendiri (bai’at Aqabah kedua; sirah). Setelah itu kaum muslimin Makkah berhijrah ke Madinah secara bergelombang.',
        },
        { t: 'h', text: 'Tiba di Quba dan Madinah' },
        {
          t: 'p',
          text: 'Rasulullah ﷺ berhijrah bersama Abu Bakar, bersembunyi di Gua Tsur, lalu tiba di Quba pada bulan Rabi’ul Awwal. Beliau tinggal beberapa malam di Bani ‘Amr bin ‘Auf dan mendirikan Masjid Quba, kemudian memasuki Madinah (HR. Bukhari no. 3906).',
        },
        {
          t: 'dalil',
          arabic: 'فَمَا رَأَيْتُ أَهْلَ الْمَدِينَةِ فَرِحُوا بِشَيْءٍ فَرَحَهُمْ بِرَسُولِ اللَّهِ ﷺ',
          text: 'Al-Bara’ bin ‘Azib berkata: “Aku tidak pernah melihat penduduk Madinah bergembira atas sesuatu seperti kegembiraan mereka menyambut Rasulullah ﷺ, hingga para budak perempuan pun berkata: Rasulullah telah datang!”',
          ref: 'HR. Bukhari no. 3925',
        },
        {
          t: 'p',
          text: 'Peristiwa hijrah kelak dijadikan awal penanggalan Islam (kalender Hijriah) pada masa Umar bin Al-Khaththab; para sahabat menghitung tahun sejak kedatangan beliau di Madinah (HR. Bukhari no. 3934).',
        },
      ],
      lessons: [
        'Dakwah yang sabar dan pengiriman guru (Mush’ab) menyiapkan masyarakat sebelum hijrah.',
        'Hijrah adalah pengorbanan meninggalkan tanah air demi menjaga agama.',
        'Kalender Hijriah mengingatkan umat pada titik balik sejarah Islam.',
      ],
    },
    {
      id: 'masyarakat',
      title: 'Membangun Masyarakat Madinah',
      subtitle: 'Masjid, persaudaraan, dan tatanan bersama',
      period: '1 – 2 H',
      blocks: [
        {
          t: 'p',
          text: 'Langkah pertama Rasulullah ﷺ di Madinah adalah membangun Masjid Nabawi di atas tanah milik dua anak yatim yang beliau beli, dan beliau ikut mengangkut batu bata (HR. Bukhari no. 3906). Masjid menjadi pusat ibadah, pendidikan, dan pemerintahan. Adzan disyariatkan pada masa ini (HR. Bukhari no. 604).',
        },
        { t: 'h', text: 'Persaudaraan Muhajirin dan Anshar' },
        {
          t: 'p',
          text: 'Rasulullah ﷺ mempersaudarakan kaum Muhajirin dengan Anshar. Sa’d bin Ar-Rabi’ menawarkan separuh hartanya kepada Abdurrahman bin ‘Auf, yang menjawab, “Semoga Allah memberkahi keluarga dan hartamu; tunjukkan saja aku pasar,” lalu ia berdagang hingga mandiri (HR. Bukhari no. 3780).',
        },
        {
          t: 'dalil',
          arabic: 'وَيُؤْثِرُونَ عَلَىٰ أَنْفُسِهِمْ وَلَوْ كَانَ بِهِمْ خَصَاصَةٌ',
          text: '“…dan mereka (Anshar) mengutamakan (Muhajirin) atas diri mereka sendiri, meskipun mereka juga memerlukan.”',
          ref: 'QS. Al-Hasyr: 9',
        },
        { t: 'h', text: 'Piagam Madinah' },
        {
          t: 'p',
          text: 'Kitab-kitab sirah (Ibnu Ishaq dalam Sirah Ibnu Hisyam) meriwayatkan sebuah dokumen perjanjian (Ash-Shahifah) yang mengatur hubungan kaum muslimin dan penduduk Madinah lainnya, termasuk kabilah Yahudi: saling membela dari serangan luar, menjaga hak masing-masing, dan merujuk perselisihan kepada Allah dan Rasul-Nya. Riwayat lengkapnya tidak bersanad bersambung, tetapi isinya diperkuat hadits-hadits shahih, seperti “Jaminan kaum muslimin itu satu” dalam shahifah Ali (HR. Bukhari no. 1870) dan perjanjian persekutuan yang dibuat Rasulullah ﷺ di rumah Anas (HR. Bukhari no. 2294, Muslim no. 2529).',
        },
      ],
      lessons: [
        'Masyarakat Islam dibangun di atas masjid, persaudaraan, dan keadilan.',
        'Kemandirian dan menjaga kehormatan diri lebih utama daripada bergantung pada pemberian.',
        'Islam menetapkan aturan yang adil bagi seluruh penduduk kota.',
      ],
    },
    {
      id: 'perjuangan',
      title: 'Masa Perjuangan: Badar hingga Khaibar',
      subtitle: 'Madinah dijaga dengan iman dan pengorbanan',
      period: '2 – 7 H',
      blocks: [
        {
          t: 'p',
          text: 'Pada tahun 2 H kiblat dipindahkan dari Baitul Maqdis ke Ka’bah (QS. Al-Baqarah: 144), dan kaum muslimin meraih kemenangan dalam Perang Badar walau jumlah mereka sedikit: “Sungguh Allah telah menolong kalian di Badar, padahal kalian dalam keadaan lemah” (QS. Ali ‘Imran: 123).',
        },
        {
          t: 'p',
          text: 'Pada tahun 3 H terjadi Perang Uhud di utara kota. Kabilah-kabilah Yahudi yang melanggar perjanjian diusir atau dihukum: Bani Qainuqa’ (2 H), Bani Nadhir (4 H; QS. Al-Hasyr: 2), dan Bani Quraizhah setelah Perang Khandaq (5 H; QS. Al-Ahzab: 26) (HR. Bukhari no. 4028, Muslim no. 1766).',
        },
        {
          t: 'p',
          text: 'Pada tahun 5 H pasukan sekutu (Ahzab) mengepung Madinah, dan kaum muslimin bertahan dengan menggali parit. Pada tahun 6 H Rasulullah ﷺ berangkat dari Madinah menuju Hudaibiyah, dan pada tahun 7 H Khaibar ditaklukkan.',
        },
      ],
      lessons: [
        'Kemenangan bergantung pada iman dan ketaatan, bukan jumlah pasukan.',
        'Pengkhianatan terhadap perjanjian membawa akibat yang adil.',
        'Ujian beruntun menguatkan masyarakat beriman.',
      ],
    },
    {
      id: 'kota-nabi',
      title: 'Ibu Kota Islam & Wafatnya Rasulullah ﷺ',
      subtitle: 'Keutamaan Madinah dalam hadits shahih',
      period: '8 – 11 H',
      blocks: [
        {
          t: 'p',
          text: 'Setelah Fathu Makkah, Rasulullah ﷺ tetap tinggal di Madinah. Tahun 9 H dikenal sebagai ‘Amul Wufud (tahun delegasi), ketika utusan kabilah-kabilah Arab datang ke Madinah untuk masuk Islam (sirah). Dari Madinah pula beliau berangkat ke Tabuk (9 H) dan haji wada’ (10 H).',
        },
        {
          t: 'p',
          text: 'Rasulullah ﷺ wafat pada bulan Rabi’ul Awwal 11 H di kamar Aisyah, “di rumahku, pada hari giliranku, bersandar di dadaku” (HR. Bukhari no. 4449), dan dimakamkan di tempat beliau wafat.',
        },
        { t: 'h', text: 'Keutamaan Madinah' },
        {
          t: 'dalil',
          arabic: 'الْمَدِينَةُ حَرَمٌ مَا بَيْنَ عَيْرٍ إِلَى ثَوْرٍ',
          text: '“Madinah adalah tanah haram, antara (gunung) ‘Air sampai (gunung) Tsur.”',
          ref: 'HR. Bukhari no. 1870, Muslim no. 1370',
        },
        {
          t: 'dalil',
          arabic: 'إِنَّ الْإِيمَانَ لَيَأْرِزُ إِلَى الْمَدِينَةِ كَمَا تَأْرِزُ الْحَيَّةُ إِلَى جُحْرِهَا',
          text: '“Sesungguhnya iman akan kembali ke Madinah sebagaimana ular kembali ke liangnya.”',
          ref: 'HR. Bukhari no. 1876, Muslim no. 147',
        },
        {
          t: 'dalil',
          text: 'Rasulullah ﷺ berdoa: “Ya Allah, jadikanlah keberkahan di Madinah dua kali lipat dari keberkahan yang Engkau berikan di Makkah” (HR. Bukhari no. 1885), dan “Ya Allah, jadikanlah kami mencintai Madinah sebagaimana kami mencintai Makkah, atau lebih” (HR. Bukhari no. 1889).',
          ref: 'HR. Bukhari no. 1885, 1889',
        },
        {
          t: 'dalil',
          text: '“Di jalan-jalan masuk Madinah ada malaikat; wabah tha’un dan Dajjal tidak akan memasukinya.”',
          ref: 'HR. Bukhari no. 1880',
        },
      ],
      lessons: [
        'Madinah dimuliakan karena menjadi tempat tinggal Rasulullah ﷺ dan pusat sunnah.',
        'Kesucian tanah haram Madinah juga wajib dijaga.',
        'Mencintai Madinah adalah bagian dari mencintai Rasulullah ﷺ dan sunnahnya.',
      ],
    },
    {
      id: 'sepanjang-sejarah',
      title: 'Madinah Sepanjang Sejarah Islam hingga Kini',
      subtitle: 'Dari ibu kota khilafah hingga kota ziarah dunia',
      period: '11 H – sekarang',
      blocks: [
        {
          t: 'p',
          text: 'Madinah menjadi ibu kota pemerintahan Abu Bakar, Umar, dan Utsman, hingga Ali bin Abi Thalib memindahkan pusat pemerintahan ke Kufah (36 H) (sejarawan). Dari Madinah para sahabat menyebarkan ilmu ke berbagai negeri, dan kota ini menjadi pusat ilmu hadits dan fikih, di antaranya melalui Imam Malik bin Anas.',
        },
        { t: 'h', text: 'Perluasan Masjid Nabawi' },
        {
          t: 'p',
          text: 'Di masa Abu Bakar, masjid tidak diubah. Umar memperluasnya dengan bahan yang sama seperti di masa Nabi ﷺ. Utsman kemudian memperluasnya secara besar-besaran dengan dinding batu berukir dan tiang batu beratap kayu jati (HR. Bukhari no. 446).',
        },
        {
          t: 'p',
          text: 'Pada masa Al-Walid bin Abdul Malik (± 88–91 H), kamar-kamar istri Nabi ﷺ dimasukkan ke dalam area masjid sehingga makam beliau berada di dalam bangunan masjid. Kubah di atas makam pertama kali dibangun pada masa Mamluk (abad ke-7 H) dan dicat hijau pada masa Utsmaniyah (abad ke-13 H) (sejarawan, antara lain As-Samhudi).',
        },
        {
          t: 'p',
          text: 'Di masa Kerajaan Arab Saudi, Masjid Nabawi diperluas berkali-kali sejak dekade 1950-an, termasuk perluasan Raja Fahd dan pemasangan payung-payung raksasa di pelataran, sehingga kini dapat menampung jutaan jamaah (sejarawan).',
        },
      ],
      lessons: [
        'Madinah adalah sumber ilmu dan sunnah yang menyebar ke seluruh dunia.',
        'Kesederhanaan masjid di masa Nabi ﷺ dan Abu Bakar menunjukkan yang utama adalah isi, bukan bangunan.',
        'Menjaga adab dan kemurnian ibadah di Masjid Nabawi adalah tanggung jawab setiap peziarah.',
      ],
    },
  ],
};

const TAIF: CityHistory = {
  city: 'taif',
  title: 'Sejarah Kota Thaif',
  arabic: 'الطائف',
  intro:
    'Thaif adalah kota pegunungan di timur Makkah, negeri kabilah Tsaqif. Kota ini menyaksikan salah satu hari terberat dalam dakwah Rasulullah ﷺ, lalu menjadi negeri Islam yang teguh, tempat peristirahatan terakhir Abdullah bin Abbas, dan kini kota mawar sekaligus gerbang miqat jamaah dari timur.',
  babs: [
    {
      id: 'tsaqif',
      title: 'Negeri Tsaqif Sebelum Islam',
      subtitle: 'Kota berbenteng di dataran tinggi Hijaz',
      period: 'Masa jahiliah',
      blocks: [
        {
          t: 'p',
          text: 'Thaif terletak di Pegunungan Sarawat pada ketinggian sekitar 1.700–2.000 m, ±90 km di timur Makkah. Udaranya sejuk dan tanahnya subur, penuh kebun anggur, delima, dan buah-buahan, berbeda jauh dengan lembah Makkah yang tandus. Penduduknya adalah kabilah Tsaqif yang hidup di balik benteng kota (sejarawan).',
        },
        {
          t: 'p',
          text: 'Thaif adalah salah satu dari “dua negeri” besar Hijaz. Ketika Al-Qur’an turun kepada Nabi ﷺ, kaum musyrikin berkata:',
        },
        {
          t: 'dalil',
          arabic: 'وَقَالُوا لَوْلَا نُزِّلَ هَٰذَا الْقُرْآنُ عَلَىٰ رَجُلٍ مِّنَ الْقَرْيَتَيْنِ عَظِيمٍ',
          text: '“Dan mereka berkata: Mengapa Al-Qur’an ini tidak diturunkan kepada seorang besar dari salah satu dua negeri ini?” Para ahli tafsir menjelaskan bahwa dua negeri itu adalah Makkah dan Thaif.',
          ref: 'QS. Az-Zukhruf: 31; Tafsir Ibnu Katsir',
        },
        {
          t: 'p',
          text: 'Di Thaif terdapat berhala Al-Lata yang diagungkan Tsaqif dan bangsa Arab lainnya. Allah menyebutnya dalam firman-Nya:',
        },
        {
          t: 'dalil',
          arabic: 'أَفَرَأَيْتُمُ اللَّاتَ وَالْعُزَّىٰ ﴿١٩﴾ وَمَنَاةَ الثَّالِثَةَ الْأُخْرَىٰ',
          text: '“Maka apakah patut kamu (orang-orang musyrik) menganggap Al-Lata dan Al-‘Uzza, dan Manah yang ketiga, yang paling terakhir (sebagai anak perempuan Allah)?”',
          ref: 'QS. An-Najm: 19–20',
        },
        {
          t: 'p',
          text: 'Tidak jauh dari Thaif terdapat Souq Ukazh, pasar tahunan terbesar bangsa Arab, tempat berdagang dan berlomba syair (HR. Bukhari no. 1770 menyebut Ukazh sebagai pasar masa jahiliah).',
        },
      ],
      lessons: ['Kesuburan dan kekayaan tidak menjamin hidayah; Thaif yang makmur justru lama menolak tauhid.', 'Al-Qur’an menghancurkan pengagungan berhala, sekuat apa pun tradisi yang menopangnya.'],
    },
    {
      id: 'dakwah-thaif',
      title: 'Hari Terberat: Dakwah ke Thaif',
      subtitle: 'Ditolak, dilempari, namun tetap mendoakan kebaikan',
      period: 'Tahun ke-10 kenabian (± 619 M)',
      blocks: [
        {
          t: 'p',
          text: 'Setelah wafatnya Abu Thalib dan Khadijah, tekanan Quraisy terhadap Nabi ﷺ semakin berat. Beliau pun berangkat ke Thaif bersama Zaid bin Haritsah, berharap Tsaqif mau menerima dan menolong dakwah (sirah).',
        },
        {
          t: 'p',
          text: 'Beliau menemui para pemuka Tsaqif, namun mereka menolak dengan kasar dan menyuruh orang-orang bodoh serta budak mereka mencaci dan melempari beliau dengan batu hingga kaki beliau berdarah (sirah: Ibnu Ishaq, Ar-Rahiq Al-Makhtum).',
        },
        { t: 'h', text: 'Malaikat penjaga gunung' },
        {
          t: 'p',
          text: 'Aisyah pernah bertanya, “Apakah engkau pernah mengalami hari yang lebih berat daripada Perang Uhud?” Beliau menjawab bahwa yang paling berat adalah ketika menawarkan diri kepada Ibnu ‘Abdi Yalil bin ‘Abdi Kulal lalu ditolak. Beliau berjalan dalam keadaan sangat sedih dan baru tersadar ketika sampai di Qarnuts Tsa’alib. Di sana Jibril datang bersama malaikat penjaga gunung yang menawarkan untuk menimpakan dua gunung (Al-Akhsyabain) kepada mereka.',
        },
        {
          t: 'dalil',
          arabic: 'بَلْ أَرْجُو أَنْ يُخْرِجَ اللَّهُ مِنْ أَصْلَابِهِمْ مَنْ يَعْبُدُ اللَّهَ وَحْدَهُ لَا يُشْرِكُ بِهِ شَيْئًا',
          text: 'Rasulullah ﷺ menjawab: “Bahkan aku berharap Allah akan mengeluarkan dari keturunan mereka orang yang menyembah Allah semata dan tidak menyekutukan-Nya dengan sesuatu pun.”',
          ref: 'HR. Bukhari no. 3231, Muslim no. 1795',
        },
        { t: 'h', text: 'Addas dan setangkai anggur' },
        {
          t: 'p',
          text: 'Kitab sirah menyebutkan bahwa beliau kemudian berteduh di kebun milik ‘Utbah dan Syaibah bin Rabi’ah. Budak mereka, Addas, seorang Nasrani dari Ninawa, menyuguhkan anggur. Ketika mendengar beliau mengucapkan “Bismillah” dan mengetahui beliau mengenal Nabi Yunus dari Ninawa, Addas mencium kepala, tangan, dan kaki beliau lalu masuk Islam (Sirah Ibnu Hisyam, dari Ibnu Ishaq; sanadnya tidak shahih, namun masyhur di kalangan ahli sirah).',
        },
        {
          t: 'p',
          text: 'Nabi ﷺ lalu kembali ke Makkah dan masuk dengan jaminan perlindungan (jiwar) Al-Muth’im bin ‘Adi (sirah). Dalam Shahih Bukhari, Nabi ﷺ pernah menyebut jasa Al-Muth’im: seandainya ia masih hidup dan meminta tawanan Badar, beliau akan membebaskan mereka untuknya (HR. Bukhari no. 3139).',
        },
      ],
      lessons: [
        'Kesabaran dan kasih sayang Nabi ﷺ: beliau memilih mendoakan hidayah daripada membalas.',
        'Harapan Nabi ﷺ terwujud: kelak Tsaqif masuk Islam dan dari keturunan Quraisy lahir para pembela tauhid.',
        'Dakwah dilakukan dengan usaha maksimal, sementara hasilnya diserahkan kepada Allah.',
      ],
    },
    {
      id: 'pengepungan',
      title: 'Hunain dan Pengepungan Thaif',
      subtitle: 'Benteng Tsaqif setelah Fathu Makkah',
      period: 'Syawal 8 H',
      blocks: [
        {
          t: 'p',
          text: 'Setelah Fathu Makkah, kabilah Hawazin dan Tsaqif berhimpun melawan kaum muslimin di Hunain. Setelah kekalahan mereka, sisa pasukan Tsaqif berlindung di balik benteng Thaif, dan Rasulullah ﷺ mengepung kota itu (sirah).',
        },
        {
          t: 'dalil',
          text: 'Abdullah bin Umar menuturkan: ketika Rasulullah ﷺ mengepung Thaif dan belum berhasil, beliau bersabda, “Kita akan pulang, insya Allah.” Para sahabat merasa berat. Beliau bersabda, “Kalau begitu, berangkatlah berperang pagi-pagi.” Mereka pun berperang dan banyak yang terluka. Lalu beliau bersabda, “Kita pulang besok, insya Allah,” dan mereka pun senang, maka Nabi ﷺ tersenyum.',
          ref: 'HR. Bukhari no. 4325, Muslim no. 1778',
        },
        {
          t: 'p',
          text: 'Lamanya pengepungan disebutkan berbeda-beda: riwayat Anas bin Malik dalam Shahih Muslim (no. 1059) menyebut empat puluh malam, sedangkan sebagian ahli sirah menyebut belasan hingga dua puluhan hari. Rasulullah ﷺ kemudian kembali ke Ji’ranah untuk membagi ghanimah Hunain dan berumrah dari sana (sirah).',
        },
      ],
      lessons: [
        'Pemimpin yang bijak menimbang maslahat: Nabi ﷺ menghentikan pengepungan yang memakan banyak korban.',
        'Kemenangan tidak selalu berupa penaklukan dengan senjata; Thaif kelak masuk Islam dengan sukarela.',
      ],
    },
    {
      id: 'islamnya-tsaqif',
      title: 'Utusan Tsaqif dan Masuk Islamnya Thaif',
      subtitle: 'Dari Urwah bin Mas’ud hingga Utsman bin Abil ‘Ash',
      period: '9 H',
      blocks: [
        {
          t: 'p',
          text: 'Pemuka Tsaqif, Urwah bin Mas’ud Ats-Tsaqafi, menyusul Nabi ﷺ dan masuk Islam, lalu kembali mengajak kaumnya hingga ia terbunuh oleh panah salah seorang dari mereka (sirah).',
        },
        {
          t: 'p',
          text: 'Pada tahun 9 H, Tsaqif mengutus delegasi ke Madinah dan menyatakan masuk Islam. Nabi ﷺ menolak permintaan mereka agar Al-Lata dibiarkan, lalu mengutus Al-Mughirah bin Syu’bah dan Abu Sufyan bin Harb untuk menghancurkannya (sirah).',
        },
        {
          t: 'p',
          text: 'Rasulullah ﷺ mengangkat Utsman bin Abil ‘Ash, anggota delegasi termuda yang paling bersemangat belajar Al-Qur’an, sebagai pemimpin Thaif (sirah). Kepadanya Nabi ﷺ berpesan:',
        },
        {
          t: 'dalil',
          arabic: 'إِذَا أَمَمْتَ قَوْمًا فَأَخِفَّ بِهِمُ الصَّلَاةَ',
          text: 'Utsman bin Abil ‘Ash berkata: “Pesan terakhir Rasulullah ﷺ kepadaku: Apabila engkau mengimami suatu kaum, ringankanlah shalat bersama mereka.”',
          ref: 'HR. Muslim no. 468',
        },
        {
          t: 'p',
          text: 'Utsman bin Abil ‘Ash juga mengadukan gangguan was-was dalam shalat, lalu Nabi ﷺ mengajarkan agar ia berlindung kepada Allah dan meludah ringan ke kiri tiga kali (HR. Muslim no. 2203). Ketika banyak kabilah murtad sepeninggal Nabi ﷺ, Tsaqif tetap teguh dalam Islam berkat nasihat Utsman bin Abil ‘Ash (sejarawan).',
        },
      ],
      lessons: [
        'Doa dan harapan Nabi ﷺ di hari Thaif terwujud: kaum yang dulu menolak menjadi pembela Islam.',
        'Kepemimpinan diberikan kepada yang paling berilmu dan bersungguh-sungguh, bukan semata yang paling tua.',
        'Tauhid tidak bisa ditawar: berhala tetap dihancurkan meski kaum baru masuk Islam.',
      ],
    },
    {
      id: 'ibnu-abbas',
      title: 'Ibnu Abbas di Thaif',
      subtitle: 'Peristirahatan terakhir “Turjumanul Qur’an”',
      period: '± 60-an – 68 H',
      blocks: [
        {
          t: 'p',
          text: 'Abdullah bin Abbas, sepupu Rasulullah ﷺ, dikenal sebagai “penerjemah Al-Qur’an” para sahabat. Nabi ﷺ mendekapnya dan berdoa, “Ya Allah, ajarkanlah kepadanya Al-Kitab” (HR. Bukhari no. 75), dan ketika Ibnu Abbas menyiapkan air wudhu untuk beliau, Nabi ﷺ berdoa, “Ya Allah, pahamkanlah ia dalam agama” (HR. Bukhari no. 143).',
        },
        {
          t: 'p',
          text: 'Pada masa fitnah antara Abdullah bin Az-Zubair dan Bani Umayyah, Ibnu Abbas menjauh ke Thaif. Beliau wafat di sana pada tahun 68 H dalam usia sekitar 70 tahun, dan dishalatkan oleh Muhammad bin Al-Hanafiyyah (sejarawan, antara lain Adz-Dzahabi dalam Siyar A’lam An-Nubala’). Masjid di dekat makamnya kini menjadi masjid utama kota lama Thaif.',
        },
      ],
      lessons: ['Menjauhi fitnah adalah sikap para ulama sahabat.', 'Ilmu yang diwariskan Ibnu Abbas tetap hidup melalui murid-muridnya seperti Mujahid, ‘Ikrimah, dan Sa’id bin Jubair.'],
    },
    {
      id: 'thaif-kini',
      title: 'Thaif Masa Kini',
      subtitle: 'Kota mawar, ibu kota musim panas, dan gerbang miqat',
      period: 'Abad ke-14 H – sekarang',
      blocks: [
        {
          t: 'p',
          text: 'Pada masa Syarif dan Utsmaniyah dibangun istana-istana seperti Istana Syubra (1905–1907) yang kemudian dipakai Raja Abdulaziz dan Raja Faisal sebagai kediaman saat berada di Thaif, lalu dijadikan museum pada 1995 (Arab News, Saudipedia). Thaif bergabung dengan pemerintahan Raja Abdulaziz pada 1343 H/1924 (sejarawan).',
        },
        {
          t: 'p',
          text: 'Karena udaranya sejuk, Thaif dijuluki ibu kota musim panas Kerajaan Arab Saudi dan “kota mawar” (Madinatul Wurud); minyak mawar Thaif terkenal hingga mancanegara. Kini Thaif adalah sebuah muhafazah di bawah Wilayah Makkah Al-Mukarramah, dengan Universitas Thaif, Bandara Internasional Thaif, serta dua masjid miqat: As-Sail Al-Kabir dan Wadi Muhrim.',
        },
        {
          t: 'p',
          text: 'Bagi jamaah haji dan umrah, Thaif biasa dikunjungi sebagai wisata sejarah. Yang perlu diingat: siapa pun yang dari Thaif menuju Makkah dengan niat umrah wajib berihram dari miqat Qarnul Manazil, baik di As-Sail Al-Kabir maupun Wadi Muhrim (HR. Bukhari no. 1524, Muslim no. 1181).',
        },
      ],
      lessons: ['Mengunjungi tempat bersejarah hendaknya menambah pelajaran dan iman, tanpa amalan yang tidak dituntunkan.', 'Ketentuan miqat tetap berlaku bagi setiap orang yang hendak berumrah dari Thaif.'],
    },
  ],
};

export const CITY_HISTORY: Record<ZCity, CityHistory> = { makkah: MAKKAH, madinah: MADINAH, taif: TAIF };

export const HISTORY_SOURCES =
  'Al-Qur’an; Shahih Al-Bukhari; Shahih Muslim; Sunan At-Tirmidzi & Ibnu Majah (hadits yang dishahihkan ulama); Sirah Ibnu Hisyam; Ar-Rahiq Al-Makhtum (Shafiyurrahman Al-Mubarakfuri); Akhbar Makkah (Al-Azraqi); Wafa’ Al-Wafa (As-Samhudi); Tafsir Ibnu Katsir; Siyar A’lam An-Nubala’ (Adz-Dzahabi).';
