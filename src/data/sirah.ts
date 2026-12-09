/**
 * Sirah Nabawiyah — perjalanan hidup Rasulullah ﷺ dari kelahiran hingga wafat.
 *
 * Disusun dengan bahasa sendiri dari Al-Qur'an, hadits shahih (Bukhari, Muslim, dan
 * hadits Sunan yang dinilai shahih/hasan), serta kitab sirah rujukan (Sirah Ibnu Hisyam,
 * Ar-Rahiq Al-Makhtum, Fiqh As-Sirah). Peristiwa yang hanya dikenal dari kitab sirah
 * ditandai "(sirah)". Angka tahun Masehi bersifat perkiraan.
 */
import type { Bab } from './sejarahKota';

export interface HistoryBook {
  title: string;
  arabic: string;
  intro: string;
  babs: Bab[];
}

export const SIRAH_SOURCES =
  'Al-Qur’an; Shahih Bukhari; Shahih Muslim; Sunan Abu Dawud, Tirmidzi & Ibnu Majah; Musnad Ahmad; Sirah Ibnu Hisyam; Ar-Rahiq Al-Makhtum (Shafiyurrahman Al-Mubarakfuri); Fiqh As-Sirah (Al-Albani).';

export const SIRAH: HistoryBook = {
  title: 'Sirah Nabawiyah',
  arabic: 'السيرة النبوية',
  intro:
    'Perjalanan hidup Rasulullah ﷺ dalam 26 bagian: dari Jazirah Arab sebelum kenabian, kelahiran, wahyu pertama, dakwah di Makkah, hijrah, membangun Madinah, hingga haji wada’ dan wafatnya beliau. Setiap bagian disertai dalil dan pelajaran.',
  babs: [
    {
      id: 'jazirah-arab',
      title: 'Jazirah Arab Menjelang Kenabian',
      subtitle: 'Negeri, kabilah, dan nasab mulia Rasulullah ﷺ',
      period: 'Abad ke-6 M',
      blocks: [
        {
          t: 'p',
          text: 'Jazirah Arab adalah semenanjung luas yang sebagian besar berupa gurun dan pegunungan, diapit dua imperium besar: Romawi di utara-barat dan Persia di timur. Penduduknya hidup berkabilah. Di Hijaz terdapat tiga kota penting: Makkah sebagai pusat ibadah dan perdagangan, Yatsrib (kelak Madinah) sebagai negeri pertanian, dan Thaif sebagai negeri berbenteng yang subur.',
        },
        {
          t: 'p',
          text: 'Agama Nabi Ibrahim, yakni tauhid, telah lama diselewengkan. Rasulullah ﷺ mengabarkan bahwa beliau melihat ‘Amr bin Luhay Al-Khuza’i menyeret ususnya di neraka, karena dialah yang pertama mengubah agama Ibrahim dengan mengadakan ritual berhala (HR. Bukhari no. 3521). Di sekitar Ka’bah kemudian berdiri 360 berhala.',
        },
        {
          t: 'p',
          text: 'Meski demikian, masih tersisa akhlak terpuji di tengah bangsa Arab: memuliakan tamu, menepati janji, berani, dan fasih berbahasa. Bahasa Arab mencapai puncak keindahannya, dan Al-Qur’an kelak turun menantang mereka dengan bahasa yang paling mereka banggakan.',
        },
        { t: 'h', text: 'Nasab yang dipilih Allah' },
        {
          t: 'dalil',
          arabic: 'إِنَّ اللَّهَ اصْطَفَى كِنَانَةَ مِنْ وَلَدِ إِسْمَاعِيلَ، وَاصْطَفَى قُرَيْشًا مِنْ كِنَانَةَ، وَاصْطَفَى مِنْ قُرَيْشٍ بَنِي هَاشِمٍ، وَاصْطَفَانِي مِنْ بَنِي هَاشِمٍ',
          text: '“Sesungguhnya Allah memilih Kinanah dari keturunan Ismail, memilih Quraisy dari Kinanah, memilih Bani Hasyim dari Quraisy, dan memilihku dari Bani Hasyim.”',
          ref: 'HR. Muslim no. 2276',
        },
        {
          t: 'p',
          text: 'Nasab beliau: Muhammad bin Abdullah bin Abdul Muththalib bin Hasyim bin Abdu Manaf bin Qushay bin Kilab, terus bersambung hingga ‘Adnan dari keturunan Nabi Ismail bin Ibrahim ‘alaihimassalam (sirah).',
        },
      ],
      lessons: [
        'Allah mengutus Rasul-Nya di saat manusia paling membutuhkan petunjuk.',
        'Syirik bermula dari satu penyimpangan kecil yang dianggap baik, lalu diwariskan turun-temurun.',
        'Kemuliaan nasab adalah karunia, tetapi kemuliaan sejati diukur dengan takwa.',
      ],
    },
    {
      id: 'kelahiran',
      title: 'Tahun Gajah dan Kelahiran Nabi ﷺ',
      subtitle: 'Peristiwa besar yang mengawali kehidupan beliau',
      period: 'Tahun Gajah (± 570/571 M)',
      blocks: [
        {
          t: 'p',
          text: 'Abrahah, penguasa Yaman di bawah Habasyah, membangun gereja megah di Shan’a dan ingin memalingkan bangsa Arab dari Ka’bah. Ia berangkat dengan pasukan bergajah untuk menghancurkan Ka’bah, tetapi Allah membinasakan mereka sebelum mencapai Makkah (sirah).',
        },
        {
          t: 'dalil',
          arabic: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ ﴿١﴾ أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ ﴿٢﴾ وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ',
          text: '“Tidakkah engkau perhatikan bagaimana Rabbmu bertindak terhadap pasukan bergajah? Bukankah Dia telah menjadikan tipu daya mereka sia-sia? Dan Dia mengirimkan kepada mereka burung yang berbondong-bondong.”',
          ref: 'QS. Al-Fil: 1–3',
        },
        {
          t: 'p',
          text: 'Di tahun itu pula Rasulullah ﷺ lahir di Makkah dari pasangan Abdullah bin Abdul Muththalib dan Aminah binti Wahb. Ayahnya telah wafat sebelum beliau lahir. Mayoritas ahli sirah menyebut beliau lahir pada bulan Rabi’ul Awwal; tanggal pastinya diperselisihkan (sirah).',
        },
        {
          t: 'dalil',
          text: 'Rasulullah ﷺ ditanya tentang puasa hari Senin, maka beliau menjawab: “Itu adalah hari aku dilahirkan dan hari aku diutus (atau diturunkan wahyu kepadaku).”',
          ref: 'HR. Muslim no. 1162',
        },
        { t: 'h', text: 'Disusui di pedalaman Bani Sa’d' },
        {
          t: 'p',
          text: 'Sesuai kebiasaan bangsawan Makkah, bayi Muhammad disusukan kepada Halimah As-Sa’diyah di pedalaman agar tumbuh sehat dan fasih berbahasa. Keluarga Halimah merasakan keberkahan sejak beliau tinggal bersama mereka (sirah).',
        },
        {
          t: 'dalil',
          text: 'Anas bin Malik menuturkan: ketika beliau masih kecil dan bermain bersama anak-anak, Jibril datang, membelah dada beliau, mengeluarkan segumpal darah dari hatinya seraya berkata, “Ini bagian setan darimu,” lalu mencucinya dengan air zamzam dalam bejana emas dan mengembalikannya.',
          ref: 'HR. Muslim no. 162',
        },
      ],
      lessons: [
        'Allah sendiri menjaga rumah-Nya; peristiwa gajah menjadi tanda besar menjelang kelahiran Nabi ﷺ.',
        'Puasa Senin disyariatkan salah satunya karena hari itu adalah hari kelahiran beliau, sehingga bentuk syukur yang dicontohkan adalah ibadah.',
        'Allah menyiapkan Rasul-Nya sejak kecil, lahir dan batin.',
      ],
    },
    {
      id: 'yatim',
      title: 'Yatim Piatu dalam Penjagaan Allah',
      subtitle: 'Kehilangan ibu, kakek, lalu diasuh Abu Thalib',
      period: 'Usia 6 – 12 tahun',
      blocks: [
        {
          t: 'p',
          text: 'Pada usia enam tahun, beliau diajak ibunya mengunjungi kerabat di Yatsrib. Dalam perjalanan pulang, Aminah wafat di Al-Abwa’. Beliau kemudian diasuh kakeknya, Abdul Muththalib, yang sangat menyayanginya, namun sang kakek pun wafat ketika beliau berusia delapan tahun. Setelah itu pamannya, Abu Thalib, mengasuh dan membela beliau hingga akhir hayatnya (sirah).',
        },
        {
          t: 'dalil',
          arabic: 'أَلَمْ يَجِدْكَ يَتِيمًا فَآوَىٰ ﴿٦﴾ وَوَجَدَكَ ضَالًّا فَهَدَىٰ ﴿٧﴾ وَوَجَدَكَ عَائِلًا فَأَغْنَىٰ',
          text: '“Bukankah Dia mendapatimu sebagai anak yatim, lalu Dia melindungimu? Dia mendapatimu belum mengetahui (syariat), lalu Dia memberimu petunjuk. Dia mendapatimu kekurangan, lalu Dia memberimu kecukupan.”',
          ref: 'QS. Adh-Dhuha: 6–8',
        },
        {
          t: 'p',
          text: 'Bertahun-tahun kemudian, beliau menziarahi makam ibunya dan menangis hingga orang-orang di sekitarnya ikut menangis. Beliau bersabda bahwa beliau diizinkan menziarahinya, lalu berpesan, “Berziarahlah ke kubur, karena ia mengingatkan kematian” (HR. Muslim no. 976).',
        },
        { t: 'h', text: 'Menggembala kambing' },
        {
          t: 'dalil',
          text: '“Tidaklah Allah mengutus seorang nabi melainkan ia pernah menggembala kambing.” Para sahabat bertanya, “Engkau juga?” Beliau menjawab, “Ya, aku dahulu menggembalakannya untuk penduduk Makkah dengan upah beberapa qirath.”',
          ref: 'HR. Bukhari no. 2262',
        },
      ],
      lessons: [
        'Kehilangan orang tua tidak menghalangi kemuliaan; Allah sendiri yang mengasuh dan mendidik Rasul-Nya.',
        'Menggembala melatih kesabaran, kepedulian, dan kepemimpinan sebelum memimpin manusia.',
        'Bekerja dengan tangan sendiri adalah sunnah para nabi.',
      ],
    },
    {
      id: 'al-amin',
      title: 'Pemuda Al-Amin',
      subtitle: 'Jujur, terpercaya, dan menikah dengan Khadijah',
      period: 'Usia 15 – 35 tahun',
      blocks: [
        {
          t: 'p',
          text: 'Sejak muda beliau dikenal jauh dari kebiasaan buruk kaumnya: tidak menyembah berhala, tidak minum khamr, dan tidak ikut hura-hura. Karena kejujurannya, penduduk Makkah menjulukinya Al-Amin, “yang terpercaya” (sirah).',
        },
        {
          t: 'p',
          text: 'Beliau menghadiri Hilful Fudhul, perjanjian para pemuka Quraisy di rumah Abdullah bin Jud’an untuk membela setiap orang yang dizalimi di Makkah. Setelah menjadi nabi beliau bersabda bahwa beliau tidak ingin menukar keikutsertaannya dalam perjanjian itu dengan unta merah, dan seandainya diajak kepada yang serupa di masa Islam pasti beliau penuhi (HR. Al-Baihaqi; dishahihkan Al-Albani).',
        },
        { t: 'h', text: 'Berdagang dan menikah' },
        {
          t: 'p',
          text: 'Khadijah binti Khuwailid, saudagar wanita terhormat, mempercayakan dagangannya kepada beliau untuk dibawa ke Syam. Ia terkesan dengan kejujuran dan keberkahan perniagaan itu, lalu melamar beliau. Mereka menikah ketika beliau berusia sekitar 25 tahun (sirah). Dari pernikahan ini lahir Al-Qasim, Zainab, Ruqayyah, Ummu Kultsum, Fathimah, dan Abdullah.',
        },
        { t: 'h', text: 'Meletakkan Hajar Aswad' },
        {
          t: 'p',
          text: 'Ketika beliau berusia sekitar 35 tahun, Quraisy merenovasi Ka’bah. Saat tiba waktu meletakkan Hajar Aswad, kabilah-kabilah hampir bertikai karena masing-masing ingin mendapat kehormatan itu. Mereka sepakat menyerahkan keputusan kepada orang pertama yang masuk masjid, dan ternyata beliau. Beliau meletakkan batu itu di atas kain, meminta setiap pemuka kabilah memegang ujungnya, lalu beliau sendiri meletakkannya di tempatnya (sirah).',
        },
      ],
      lessons: [
        'Akhlak mulia sebelum kenabian menjadi bukti kejujuran dakwah beliau kelak.',
        'Membela orang yang dizalimi adalah nilai yang dipuji Islam, dari siapa pun inisiatifnya.',
        'Kebijaksanaan dapat meredam perselisihan besar dengan solusi yang adil bagi semua pihak.',
      ],
    },
    {
      id: 'wahyu-pertama',
      title: 'Wahyu Pertama di Gua Hira',
      subtitle: '“Bacalah dengan nama Rabbmu”',
      period: 'Ramadhan, usia 40 tahun (± 610 M)',
      blocks: [
        {
          t: 'p',
          text: 'Menjelang usia empat puluh, beliau gemar menyendiri dan beribadah di Gua Hira di Jabal Nur selama beberapa malam, lalu pulang mengambil bekal. Awal wahyu yang beliau terima berupa mimpi yang benar, yang terjadi persis seperti fajar subuh.',
        },
        {
          t: 'dalil',
          arabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ﴿١﴾ خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ ﴿٢﴾ اقْرَأْ وَرَبُّكَ الْأَكْرَمُ',
          text: 'Malaikat Jibril datang dan berkata, “Bacalah!” Beliau menjawab, “Aku tidak bisa membaca.” Setelah tiga kali didekap dengan kuat, Jibril membacakan: “Bacalah dengan (menyebut) nama Rabbmu yang menciptakan. Dia menciptakan manusia dari segumpal darah. Bacalah, dan Rabbmulah Yang Maha Pemurah.”',
          ref: 'HR. Bukhari no. 3, Muslim no. 160; QS. Al-‘Alaq: 1–3',
        },
        {
          t: 'p',
          text: 'Beliau pulang dengan hati bergetar dan berkata kepada Khadijah, “Selimutilah aku.” Setelah tenang, beliau menceritakan kejadiannya dan berkata, “Aku mengkhawatirkan diriku.”',
        },
        {
          t: 'dalil',
          arabic: 'كَلَّا وَاللَّهِ مَا يُخْزِيكَ اللَّهُ أَبَدًا',
          text: 'Khadijah menjawab: “Sekali-kali tidak. Demi Allah, Allah tidak akan menghinakanmu selamanya. Engkau menyambung silaturahim, menanggung beban orang lemah, membantu orang yang tidak punya, memuliakan tamu, dan menolong orang yang tertimpa musibah.”',
          ref: 'HR. Bukhari no. 3',
        },
        {
          t: 'p',
          text: 'Khadijah lalu membawa beliau kepada sepupunya, Waraqah bin Naufal, seorang Nasrani yang memahami kitab-kitab terdahulu. Waraqah memastikan bahwa yang datang adalah Namus (Jibril) yang dahulu datang kepada Musa, dan berharap masih hidup ketika kaum beliau mengusirnya (HR. Bukhari no. 3).',
        },
      ],
      lessons: [
        'Wahyu pertama memerintahkan membaca: Islam dibangun di atas ilmu.',
        'Khadijah adalah teladan istri yang menenangkan dan menguatkan suami di saat paling berat.',
        'Akhlak mulia menjadi alasan yakin bahwa Allah tidak akan menelantarkan hamba-Nya.',
      ],
    },
    {
      id: 'dakwah-awal',
      title: 'Dakwah Sembunyi-sembunyi dan Terang-terangan',
      subtitle: 'Dari Darul Arqam hingga Bukit Shafa',
      period: 'Tahun 1 – 3 kenabian',
      blocks: [
        {
          t: 'dalil',
          arabic: 'يَا أَيُّهَا الْمُدَّثِّرُ ﴿١﴾ قُمْ فَأَنذِرْ ﴿٢﴾ وَرَبَّكَ فَكَبِّرْ',
          text: '“Wahai orang yang berselimut! Bangunlah, lalu berilah peringatan! Dan agungkanlah Rabbmu!”',
          ref: 'QS. Al-Muddatstsir: 1–3',
        },
        {
          t: 'p',
          text: 'Selama sekitar tiga tahun, dakwah dilakukan secara diam-diam kepada orang-orang terdekat. Yang pertama beriman adalah Khadijah, kemudian Ali bin Abi Thalib, Zaid bin Haritsah, dan Abu Bakar Ash-Shiddiq. Melalui Abu Bakar masuk Islam Utsman bin Affan, Az-Zubair bin Al-‘Awwam, Abdurrahman bin ‘Auf, Sa’d bin Abi Waqqash, dan Thalhah bin ‘Ubaidillah. Mereka belajar di rumah Al-Arqam bin Abil Arqam di dekat Shafa (sirah).',
        },
        { t: 'h', text: 'Seruan dari atas Shafa' },
        {
          t: 'dalil',
          arabic: 'وَأَنذِرْ عَشِيرَتَكَ الْأَقْرَبِينَ',
          text: 'Ketika turun ayat “Dan berilah peringatan kepada kerabat-kerabatmu yang terdekat”, Nabi ﷺ naik ke Bukit Shafa dan memanggil kabilah-kabilah Quraisy. Beliau bertanya, “Bagaimana pendapat kalian jika aku kabarkan bahwa ada pasukan berkuda di balik lembah ini yang hendak menyerang kalian, apakah kalian akan mempercayaiku?” Mereka menjawab, “Ya, kami tidak pernah mendapatimu berdusta.” Beliau bersabda, “Sesungguhnya aku adalah pemberi peringatan bagi kalian sebelum datangnya azab yang pedih.” Abu Lahab berkata, “Celakalah engkau! Hanya untuk ini engkau mengumpulkan kami?” Lalu turunlah surah Al-Masad.',
          ref: 'QS. Asy-Syu’ara’: 214; HR. Bukhari no. 4770, Muslim no. 208',
        },
      ],
      lessons: [
        'Dakwah dimulai dari keluarga dan orang terdekat, dengan cara yang sesuai keadaan.',
        'Kejujuran yang diakui bahkan oleh musuh adalah modal utama seorang da’i.',
        'Kedekatan nasab tidak menyelamatkan tanpa iman, seperti Abu Lahab paman Nabi sendiri.',
      ],
    },
    {
      id: 'penindasan',
      title: 'Ujian dan Penindasan di Makkah',
      subtitle: 'Bilal, keluarga Yasir, dan kesabaran para sahabat',
      period: 'Tahun 4 – 10 kenabian',
      blocks: [
        {
          t: 'p',
          text: 'Setelah dakwah dilakukan terang-terangan, Quraisy berusaha menghentikannya dengan ejekan, tuduhan, tawaran harta dan kedudukan, hingga penyiksaan. Yang paling menderita adalah para budak dan orang lemah yang tidak punya pelindung (sirah).',
        },
        {
          t: 'p',
          text: 'Bilal bin Rabah dijemur di padang pasir dengan batu besar di dadanya oleh majikannya, Umayyah bin Khalaf, namun ia terus mengucapkan, “Ahad, Ahad.” Abu Bakar kemudian membelinya dan memerdekakannya. Yasir, istrinya Sumayyah, dan putra mereka ‘Ammar disiksa bersama; Sumayyah gugur sebagai syahidah pertama dalam Islam (sirah).',
        },
        {
          t: 'p',
          text: 'Rasulullah ﷺ sendiri tidak luput dari gangguan. Suatu ketika beliau sujud di dekat Ka’bah, lalu ‘Uqbah bin Abi Mu’ith meletakkan kotoran isi perut unta di punggung beliau, hingga Fathimah datang menyingkirkannya (HR. Bukhari no. 240, Muslim no. 1794).',
        },
        {
          t: 'dalil',
          text: 'Khabbab bin Al-Arat mengadu kepada Nabi ﷺ yang sedang berbantal kain di bawah naungan Ka’bah, “Tidakkah engkau memohonkan pertolongan untuk kami?” Beliau menjawab bahwa orang beriman sebelum mereka ada yang digergaji dan disisir dengan sisir besi, namun tidak berpaling dari agamanya. “Demi Allah, urusan ini pasti akan sempurna… tetapi kalian tergesa-gesa.”',
          ref: 'HR. Bukhari no. 3612',
        },
      ],
      lessons: [
        'Iman yang benar membuat seseorang teguh meski disiksa.',
        'Kemenangan dakwah membutuhkan kesabaran; jangan tergesa-gesa memetik hasil.',
        'Membebaskan orang yang tertindas, seperti dilakukan Abu Bakar, termasuk amal yang paling mulia.',
      ],
    },
    {
      id: 'habasyah',
      title: 'Hijrah ke Habasyah',
      subtitle: 'Mencari perlindungan pada raja yang adil',
      period: 'Tahun 5 kenabian',
      blocks: [
        {
          t: 'p',
          text: 'Melihat penderitaan para sahabat, Rasulullah ﷺ mengizinkan mereka berhijrah ke Habasyah (Etiopia), negeri yang dipimpin raja Nasrani yang adil, An-Najasyi. Rombongan pertama berjumlah belasan orang, di antaranya Utsman bin Affan dan istrinya Ruqayyah putri Nabi ﷺ. Rombongan berikutnya lebih besar, dipimpin Ja’far bin Abi Thalib (sirah).',
        },
        {
          t: 'p',
          text: 'Quraisy mengutus ‘Amr bin Al-‘Ash dengan hadiah agar An-Najasyi menyerahkan kaum muslimin. Di hadapan raja, Ja’far menjelaskan keadaan mereka di masa jahiliah dan ajaran yang dibawa Nabi ﷺ, lalu membacakan awal surah Maryam. An-Najasyi menangis dan menolak menyerahkan mereka (HR. Ahmad dari Ummu Salamah; sanadnya hasan).',
        },
        {
          t: 'dalil',
          text: 'Ketika An-Najasyi wafat, Nabi ﷺ mengabarkannya kepada para sahabat pada hari wafatnya, lalu keluar ke tempat shalat, membuat shaf, dan bertakbir empat kali (shalat ghaib untuknya).',
          ref: 'HR. Bukhari no. 1245, Muslim no. 951',
        },
      ],
      lessons: [
        'Hijrah demi menjaga agama adalah jalan yang ditempuh ketika dakwah terhimpit.',
        'Keadilan seorang pemimpin menjadi sebab Allah membuka hatinya kepada kebenaran.',
        'Menjelaskan Islam dengan jujur dan bijak dapat melunakkan hati yang semula diprovokasi.',
      ],
    },
    {
      id: 'hamzah-umar-boikot',
      title: 'Islamnya Hamzah dan Umar, lalu Pemboikotan',
      subtitle: 'Kekuatan baru dan tiga tahun di Syi’b Abi Thalib',
      period: 'Tahun 6 – 10 kenabian',
      blocks: [
        {
          t: 'p',
          text: 'Hamzah bin Abdul Muththalib, paman Nabi ﷺ yang dikenal pemberani, masuk Islam setelah membela keponakannya yang dicaci Abu Jahal. Tak lama kemudian Umar bin Al-Khaththab, yang sebelumnya keras memusuhi Islam, masuk Islam setelah mendengar ayat-ayat surah Thaha (sirah).',
        },
        {
          t: 'dalil',
          text: 'Abdullah bin Mas’ud berkata: “Kami senantiasa merasa mulia sejak Umar masuk Islam.”',
          ref: 'HR. Bukhari no. 3684',
        },
        { t: 'h', text: 'Pemboikotan' },
        {
          t: 'p',
          text: 'Quraisy lalu bersepakat memboikot Bani Hasyim dan Bani Al-Muththalib: tidak berjual beli, tidak menikah, dan tidak bergaul dengan mereka sampai mereka menyerahkan Nabi ﷺ. Piagam boikot digantung di Ka’bah. Selama sekitar tiga tahun mereka terkurung di Syi’b Abi Thalib hingga makan dedaunan, sebelum beberapa tokoh Quraisy membatalkan piagam itu (sirah).',
        },
        {
          t: 'dalil',
          text: 'Saat haji wada’, Nabi ﷺ bersabda bahwa esok beliau akan singgah di Khaif Bani Kinanah, tempat Quraisy dahulu bersumpah di atas kekafiran, yaitu bersekutu melawan Bani Hasyim dan Bani Al-Muththalib agar tidak berjual beli dan menikah dengan mereka sampai mereka menyerahkan Nabi ﷺ.',
          ref: 'HR. Bukhari no. 1590, Muslim no. 1314',
        },
      ],
      lessons: [
        'Hidayah bisa datang kepada orang yang paling keras memusuhi; jangan berputus asa mendoakan.',
        'Solidaritas keluarga Bani Hasyim, bahkan yang belum beriman, menunjukkan kuatnya ikatan kekerabatan yang Allah jadikan sebab perlindungan.',
        'Kesabaran dalam kesempitan berakhir dengan jalan keluar dari Allah.',
      ],
    },
    {
      id: 'amul-huzni-thaif',
      title: 'Tahun Kesedihan dan Dakwah ke Thaif',
      subtitle: 'Wafatnya Abu Thalib dan Khadijah',
      period: 'Tahun 10 kenabian',
      blocks: [
        {
          t: 'p',
          text: 'Tak lama setelah boikot berakhir, dua penopang utama Nabi ﷺ wafat dalam waktu berdekatan: Abu Thalib, pelindung beliau dari gangguan Quraisy, dan Khadijah, istri yang paling setia. Para ahli sirah menyebut tahun ini ‘Amul Huzni, tahun kesedihan (sirah).',
        },
        {
          t: 'dalil',
          arabic: 'إِنَّكَ لَا تَهْدِي مَنْ أَحْبَبْتَ وَلَٰكِنَّ اللَّهَ يَهْدِي مَن يَشَاءُ',
          text: 'Menjelang wafat Abu Thalib, Nabi ﷺ memintanya mengucapkan “Laa ilaaha illallah”, namun Abu Jahal dan Abdullah bin Abi Umayyah terus membujuknya hingga ia wafat di atas agama Abdul Muththalib. Lalu turun ayat: “Sesungguhnya engkau tidak dapat memberi petunjuk kepada orang yang engkau cintai, tetapi Allah memberi petunjuk kepada siapa yang Dia kehendaki.”',
          ref: 'HR. Bukhari no. 3884, Muslim no. 24; QS. Al-Qashash: 56',
        },
        { t: 'h', text: 'Ke Thaif' },
        {
          t: 'p',
          text: 'Beliau lalu berangkat ke Thaif bersama Zaid bin Haritsah untuk mengajak kabilah Tsaqif, namun mereka menolak dan menyuruh orang-orang bodoh melempari beliau. Ketika malaikat penjaga gunung menawarkan untuk menimpakan dua gunung kepada penduduk Makkah, beliau menjawab, “Bahkan aku berharap Allah akan mengeluarkan dari keturunan mereka orang yang menyembah Allah semata dan tidak menyekutukan-Nya” (HR. Bukhari no. 3231, Muslim no. 1795). Kisah lengkapnya ada di Sejarah Kota Thaif.',
        },
      ],
      lessons: [
        'Hidayah sepenuhnya milik Allah; kewajiban kita berdakwah dan berdoa.',
        'Kesedihan yang besar dihadapi dengan terus berdakwah, bukan berhenti.',
        'Kasih sayang kepada umat lebih didahulukan daripada membalas kezaliman.',
      ],
    },
    {
      id: 'isra-miraj',
      title: 'Isra’ dan Mi’raj',
      subtitle: 'Perjalanan malam dan diwajibkannya shalat lima waktu',
      period: 'Sekitar setahun sebelum hijrah',
      blocks: [
        {
          t: 'dalil',
          arabic: 'سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ لِنُرِيَهُ مِنْ آيَاتِنَا',
          text: '“Mahasuci (Allah) yang telah memperjalankan hamba-Nya pada suatu malam dari Masjidil Haram ke Masjidil Aqsha yang telah Kami berkahi sekelilingnya, agar Kami perlihatkan kepadanya sebagian tanda-tanda (kebesaran) Kami.”',
          ref: 'QS. Al-Isra’: 1',
        },
        {
          t: 'p',
          text: 'Dalam satu malam, Nabi ﷺ diperjalankan dengan Buraq dari Masjidil Haram ke Baitul Maqdis, mengimami para nabi, lalu dinaikkan melewati tujuh langit. Di setiap langit beliau bertemu para nabi: Adam, Isa dan Yahya, Yusuf, Idris, Harun, Musa, dan Ibrahim, hingga sampai di Sidratul Muntaha (HR. Bukhari no. 3887, Muslim no. 162).',
        },
        {
          t: 'dalil',
          text: 'Allah mewajibkan lima puluh shalat sehari semalam. Atas saran Musa, beliau terus kembali memohon keringanan hingga menjadi lima. Lalu Allah berfirman bahwa yang lima itu bernilai lima puluh: “Tidak akan diganti ketetapan di sisi-Ku.”',
          ref: 'HR. Bukhari no. 349, Muslim no. 162',
        },
        {
          t: 'p',
          text: 'Esok harinya Quraisy mendustakan beliau dan sebagian orang yang lemah imannya goyah. Abu Bakar justru berkata bahwa jika beliau yang mengatakannya maka pasti benar, karena ia membenarkan kabar langit yang lebih besar dari itu. Karena itulah ia digelari Ash-Shiddiq (sirah; diriwayatkan Al-Hakim).',
        },
      ],
      lessons: [
        'Shalat adalah satu-satunya ibadah yang diwajibkan langsung di atas langit; kedudukannya sangat agung.',
        'Setelah tahun kesedihan, Allah memuliakan Rasul-Nya dengan perjalanan yang menghibur dan meneguhkan.',
        'Iman sejati membenarkan kabar dari Allah dan Rasul-Nya meski akal manusia belum menjangkaunya.',
      ],
    },
    {
      id: 'aqabah',
      title: 'Baiat Aqabah Pertama dan Kedua',
      subtitle: 'Cahaya Islam menyebar ke Yatsrib',
      period: 'Tahun 11 – 13 kenabian',
      blocks: [
        {
          t: 'p',
          text: 'Setiap musim haji, Nabi ﷺ menemui kabilah-kabilah yang datang ke Makkah. Suatu ketika beliau berjumpa enam orang dari Khazraj Yatsrib di Aqabah, Mina. Mereka beriman dan berjanji mengajak kaumnya (sirah).',
        },
        {
          t: 'dalil',
          text: 'Tahun berikutnya dua belas orang berbaiat. Ubadah bin Ash-Shamit, salah satunya, menuturkan isi baiat: tidak menyekutukan Allah, tidak mencuri, tidak berzina, tidak membunuh anak, tidak berbuat dusta, dan tidak bermaksiat dalam perkara yang ma’ruf.',
          ref: 'HR. Bukhari no. 18, Muslim no. 1709',
        },
        {
          t: 'p',
          text: 'Nabi ﷺ mengutus Mush’ab bin ‘Umair ke Yatsrib untuk mengajarkan Al-Qur’an. Dalam setahun Islam tersebar ke hampir setiap rumah Anshar. Pada musim haji berikutnya, sekitar 73 laki-laki dan 2 perempuan berbaiat di Aqabah untuk membela Nabi ﷺ seperti membela keluarga mereka sendiri, dan menyambut beliau jika berhijrah (sirah).',
        },
      ],
      lessons: [
        'Pintu pertolongan Allah sering datang dari arah yang tidak disangka.',
        'Satu da’i yang ikhlas dan berilmu seperti Mush’ab dapat mengubah satu kota.',
        'Perjanjian dalam Islam dimulai dengan tauhid dan akhlak.',
      ],
    },
    {
      id: 'hijrah',
      title: 'Hijrah ke Madinah',
      subtitle: 'Dari Gua Tsur hingga Quba',
      period: 'Rabi’ul Awwal, tahun 1 H (622 M)',
      blocks: [
        {
          t: 'p',
          text: 'Para sahabat berhijrah ke Madinah secara bertahap. Quraisy yang khawatir lalu bersepakat di Darun Nadwah untuk membunuh Nabi ﷺ dengan melibatkan pemuda dari setiap kabilah. Allah memberitahukan rencana itu kepada Rasul-Nya (QS. Al-Anfal: 30). Beliau keluar dari rumah pada malam hari, sementara Ali bin Abi Thalib tidur di tempat tidur beliau (sirah).',
        },
        {
          t: 'p',
          text: 'Bersama Abu Bakar, beliau bersembunyi tiga malam di Gua Tsur di selatan Makkah, arah yang berlawanan dengan Madinah. Abdullah bin Abi Bakar membawa kabar, Asma’ membawa makanan, dan ‘Amir bin Fuhairah menggembala kambing untuk menghapus jejak. Mereka dipandu Abdullah bin Uraiqith menempuh jalur pesisir (HR. Bukhari no. 3905).',
        },
        {
          t: 'dalil',
          arabic: 'مَا ظَنُّكَ يَا أَبَا بَكْرٍ بِاثْنَيْنِ اللَّهُ ثَالِثُهُمَا',
          text: 'Abu Bakar berkata, “Seandainya salah seorang dari mereka melihat ke bawah kakinya, pasti ia melihat kita.” Nabi ﷺ menjawab: “Bagaimana dugaanmu, wahai Abu Bakar, terhadap dua orang yang Allah adalah yang ketiganya?”',
          ref: 'HR. Bukhari no. 3653, Muslim no. 2381; QS. At-Taubah: 40',
        },
        {
          t: 'p',
          text: 'Suraqah bin Malik yang mengejar demi hadiah seratus unta terperosok kakinya ke pasir berkali-kali, lalu meminta jaminan keamanan (HR. Bukhari no. 3906). Setibanya di Quba, Nabi ﷺ tinggal beberapa hari dan membangun Masjid Quba, lalu memasuki Madinah disambut gembira kaum Anshar.',
        },
      ],
      lessons: [
        'Tawakal sejati disertai perencanaan yang matang: arah gua, penunjuk jalan, pembawa kabar, dan penghapus jejak.',
        'Seluruh keluarga Abu Bakar berperan dalam hijrah: dakwah adalah kerja bersama.',
        'Peristiwa hijrah dijadikan awal kalender Islam oleh Umar bin Al-Khaththab.',
      ],
    },
    {
      id: 'membangun-madinah',
      title: 'Membangun Masyarakat Madinah',
      subtitle: 'Masjid, persaudaraan, dan piagam bersama',
      period: 'Tahun 1 – 2 H',
      blocks: [
        {
          t: 'p',
          text: 'Langkah pertama Nabi ﷺ di Madinah adalah membangun masjid di atas tanah milik dua anak yatim Bani An-Najjar yang beliau beli. Beliau sendiri ikut mengangkut batu bata bersama para sahabat (HR. Bukhari no. 428). Masjid menjadi pusat ibadah, ilmu, musyawarah, dan pemerintahan.',
        },
        {
          t: 'p',
          text: 'Beliau mempersaudarakan Muhajirin dan Anshar. Sa’d bin Ar-Rabi’ menawarkan separuh hartanya kepada saudaranya, Abdurrahman bin ‘Auf, namun Abdurrahman berkata, “Semoga Allah memberkahi keluarga dan hartamu. Tunjukkan saja kepadaku di mana pasar” (HR. Bukhari no. 2049).',
        },
        {
          t: 'p',
          text: 'Beliau juga menetapkan piagam yang mengatur hubungan kaum muslimin dengan kabilah-kabilah Yahudi dan penduduk Madinah lainnya: saling membela dari serangan luar dan menyerahkan perselisihan kepada Allah dan Rasul-Nya (sirah, Ibnu Ishaq). Adzan disyariatkan melalui mimpi Abdullah bin Zaid yang dibenarkan Nabi ﷺ (HR. Abu Dawud no. 499).',
        },
        {
          t: 'dalil',
          arabic: 'قَدْ نَرَىٰ تَقَلُّبَ وَجْهِكَ فِي السَّمَاءِ ۖ فَلَنُوَلِّيَنَّكَ قِبْلَةً تَرْضَاهَا ۚ فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ',
          text: 'Selama enam belas atau tujuh belas bulan kaum muslimin shalat menghadap Baitul Maqdis, lalu turun ayat: “Sungguh Kami (sering) melihat wajahmu menengadah ke langit, maka akan Kami palingkan engkau ke kiblat yang engkau sukai. Palingkanlah wajahmu ke arah Masjidil Haram.”',
          ref: 'HR. Bukhari no. 40; QS. Al-Baqarah: 144',
        },
      ],
      lessons: [
        'Masyarakat Islam dibangun di atas masjid, ukhuwah, dan aturan yang adil.',
        'Menjaga harga diri dengan bekerja lebih utama daripada bergantung pada pemberian.',
        'Ketaatan para sahabat yang langsung berpaling ke Ka’bah menunjukkan kesiapan menerima perintah Allah.',
      ],
    },
    {
      id: 'badar',
      title: 'Perang Badar',
      subtitle: 'Hari Al-Furqan, pembeda yang hak dan batil',
      period: '17 Ramadhan 2 H',
      blocks: [
        {
          t: 'p',
          text: 'Kaum muslimin keluar untuk menghadang kafilah dagang Quraisy pimpinan Abu Sufyan yang pulang dari Syam. Kafilah berhasil lolos melalui jalur pesisir, namun Quraisy telanjur mengerahkan sekitar seribu pasukan. Setelah bermusyawarah dan mendengar tekad kaum Anshar, Nabi ﷺ memutuskan menghadapi mereka di Badar (sirah).',
        },
        {
          t: 'dalil',
          text: 'Al-Bara’ bin ‘Azib berkata bahwa jumlah pasukan Badar tiga ratus sekian belas orang, sebanyak pasukan Thalut yang menyeberangi sungai bersamanya.',
          ref: 'HR. Bukhari no. 3957',
        },
        {
          t: 'dalil',
          arabic: 'اللَّهُمَّ أَنْجِزْ لِي مَا وَعَدْتَنِي',
          text: 'Pada malam pertempuran Nabi ﷺ menghadap kiblat dan terus berdoa dengan mengangkat tangan hingga selendangnya jatuh: “Ya Allah, penuhilah apa yang Engkau janjikan kepadaku…” Abu Bakar memungut selendang itu dan menghibur beliau. Lalu Allah menurunkan ayat tentang bala bantuan seribu malaikat.',
          ref: 'HR. Muslim no. 1763; QS. Al-Anfal: 9',
        },
        {
          t: 'p',
          text: 'Pasukan Quraisy kalah. Sekitar tujuh puluh orang dari mereka terbunuh, termasuk Abu Jahal, dan tujuh puluh lainnya ditawan; dari kaum muslimin gugur empat belas syuhada (sirah).',
        },
        {
          t: 'dalil',
          arabic: 'وَلَقَدْ نَصَرَكُمُ اللَّهُ بِبَدْرٍ وَأَنتُمْ أَذِلَّةٌ',
          text: '“Sungguh Allah telah menolong kalian dalam Perang Badar, padahal kalian dalam keadaan lemah.” Nabi ﷺ juga mengabarkan kemuliaan Ahli Badar: “Barangkali Allah telah melihat kepada Ahli Badar lalu berfirman: Berbuatlah sesuka kalian, sungguh Aku telah mengampuni kalian.”',
          ref: 'QS. Ali ‘Imran: 123; HR. Bukhari no. 3007, Muslim no. 2494',
        },
      ],
      lessons: [
        'Kemenangan bukan ditentukan banyaknya jumlah, melainkan pertolongan Allah.',
        'Musyawarah tetap dilakukan meski Nabi ﷺ menerima wahyu.',
        'Doa yang sungguh-sungguh adalah senjata utama seorang mukmin.',
      ],
    },
    {
      id: 'uhud',
      title: 'Perang Uhud',
      subtitle: 'Pelajaran mahal dari ketidaktaatan',
      period: 'Syawal 3 H',
      blocks: [
        {
          t: 'p',
          text: 'Quraisy datang membalas kekalahan Badar dengan sekitar tiga ribu pasukan. Setelah bermusyawarah, kaum muslimin keluar menghadapi mereka di kaki Gunung Uhud. Di tengah jalan, Abdullah bin Ubay menarik sepertiga pasukan pulang, sehingga tersisa sekitar tujuh ratus orang (sirah).',
        },
        {
          t: 'dalil',
          text: 'Nabi ﷺ menempatkan lima puluh pemanah di bukit kecil di bawah pimpinan Abdullah bin Jubair dan berpesan: “Jika kalian melihat kami disambar burung sekalipun, jangan tinggalkan tempat kalian ini sampai aku mengutus seseorang kepada kalian.”',
          ref: 'HR. Bukhari no. 3039',
        },
        {
          t: 'p',
          text: 'Awalnya kaum muslimin unggul. Namun ketika melihat musuh lari, sebagian besar pemanah turun mengambil ghanimah. Khalid bin Al-Walid, yang saat itu masih musyrik, memanfaatkan celah itu dan menyerang dari belakang. Barisan kaum muslimin kacau, tersebar kabar Nabi ﷺ terbunuh, dan sekitar tujuh puluh sahabat gugur, di antaranya Hamzah yang dibunuh oleh Wahsyi (HR. Bukhari no. 4072).',
        },
        {
          t: 'dalil',
          text: 'Wajah Nabi ﷺ terluka dan gigi seri beliau patah. Beliau mengusap darah sambil berkata, “Bagaimana akan beruntung suatu kaum yang melukai nabi mereka?” Lalu turun ayat: “Tidak ada sedikit pun campur tanganmu dalam urusan mereka itu…”',
          ref: 'HR. Muslim no. 1791; QS. Ali ‘Imran: 128',
        },
      ],
      lessons: [
        'Melanggar perintah pemimpin sedikit saja bisa mengubah kemenangan menjadi musibah (QS. Ali ‘Imran: 152).',
        'Cinta dunia (ghanimah) adalah pintu kelemahan.',
        'Musibah menyaring siapa yang benar imannya dan siapa yang munafik.',
      ],
    },
    {
      id: 'ujian-pasca-uhud',
      title: 'Ujian Setelah Uhud',
      subtitle: 'Ar-Raji’, Bi’r Ma’unah, dan pengusiran Bani Nadhir',
      period: 'Tahun 4 H',
      blocks: [
        {
          t: 'p',
          text: 'Setelah Uhud, sebagian kabilah berani mengkhianati kaum muslimin. Di Ar-Raji’, sepuluh sahabat yang diutus mengajarkan agama dikhianati; Khubaib bin ‘Adi ditawan lalu dibunuh di Makkah. Sebelum dibunuh ia meminta waktu shalat dua rakaat, sehingga ia menjadi orang pertama yang mencontohkan shalat dua rakaat sebelum dibunuh dalam keadaan sabar (HR. Bukhari no. 3045).',
        },
        {
          t: 'dalil',
          text: 'Di Bi’r Ma’unah, sekitar tujuh puluh qurra’ (penghafal Al-Qur’an) yang diutus berdakwah dibunuh secara khianat. Nabi ﷺ sangat berduka dan membaca qunut selama sebulan mendoakan kebinasaan kabilah-kabilah yang mengkhianati mereka.',
          ref: 'HR. Bukhari no. 4090, Muslim no. 677',
        },
        {
          t: 'p',
          text: 'Yahudi Bani Nadhir melanggar perjanjian dan berencana membunuh Nabi ﷺ dengan menjatuhkan batu dari atas rumah. Setelah dikepung, mereka diusir dari Madinah dengan membawa harta yang bisa diangkut unta, dan peristiwa ini diabadikan dalam surah Al-Hasyr (QS. Al-Hasyr: 2; sirah).',
        },
      ],
      lessons: [
        'Para pengajar Al-Qur’an rela mengorbankan nyawa demi menyampaikan ilmu.',
        'Qunut nazilah disyariatkan ketika kaum muslimin ditimpa musibah besar.',
        'Pengkhianatan janji mendatangkan akibat yang buruk bagi pelakunya.',
      ],
    },
    {
      id: 'khandaq',
      title: 'Perang Khandaq (Ahzab) dan Bani Quraizhah',
      subtitle: 'Parit pertahanan menghadapi pasukan sekutu',
      period: 'Syawal – Dzulqa’dah 5 H',
      blocks: [
        {
          t: 'p',
          text: 'Pemuka Bani Nadhir menghasut Quraisy, Ghathafan, dan kabilah-kabilah lain hingga terkumpul sekitar sepuluh ribu pasukan sekutu (Ahzab). Atas usulan Salman Al-Farisi, kaum muslimin menggali parit di sisi utara Madinah yang terbuka (sirah).',
        },
        {
          t: 'p',
          text: 'Nabi ﷺ ikut menggali dalam keadaan lapar hingga mengikat batu di perut. Ketika para sahabat menemukan batu besar yang tidak dapat dipecahkan, beliau sendiri memukulnya hingga hancur (HR. Bukhari no. 4101). Sambil bekerja mereka bersenandung, dan beliau menyahut, “Ya Allah, tidak ada kehidupan kecuali kehidupan akhirat, maka ampunilah kaum Anshar dan Muhajirin” (HR. Bukhari no. 2834).',
        },
        {
          t: 'dalil',
          arabic: 'إِذْ جَاءُوكُم مِّن فَوْقِكُمْ وَمِنْ أَسْفَلَ مِنكُمْ وَإِذْ زَاغَتِ الْأَبْصَارُ وَبَلَغَتِ الْقُلُوبُ الْحَنَاجِرَ',
          text: '“(Ingatlah) ketika mereka datang kepada kalian dari atas dan dari bawah kalian, dan ketika penglihatan kalian terpana dan hati kalian naik sampai ke tenggorokan.” Pengepungan berlangsung sekitar sebulan, lalu Allah mengirimkan angin kencang dan bala tentara yang tidak terlihat hingga pasukan sekutu pulang.',
          ref: 'QS. Al-Ahzab: 9–10',
        },
        {
          t: 'p',
          text: 'Yahudi Bani Quraizhah mengkhianati perjanjian di saat paling genting. Usai Khandaq, Nabi ﷺ bersabda, “Janganlah seorang pun shalat Ashar kecuali di Bani Quraizhah” (HR. Bukhari no. 946). Mereka dikepung lalu menerima keputusan Sa’d bin Mu’adz, yang menetapkan hukuman bagi pengkhianatan mereka (HR. Bukhari no. 4121).',
        },
      ],
      lessons: [
        'Mengambil ide yang baik dari siapa pun, seperti usulan Salman, termasuk kebijaksanaan.',
        'Pemimpin yang ikut berpayah bersama rakyatnya menumbuhkan semangat dan cinta.',
        'Pertolongan Allah datang setelah ujian mencapai puncaknya.',
      ],
    },
    {
      id: 'hudaibiyah',
      title: 'Perjanjian Hudaibiyah dan Surat kepada Para Raja',
      subtitle: '“Sungguh Kami telah memberimu kemenangan yang nyata”',
      period: 'Dzulqa’dah 6 H – awal 7 H',
      blocks: [
        {
          t: 'p',
          text: 'Nabi ﷺ berangkat umrah bersama sekitar 1.400 sahabat, namun Quraisy menghalangi mereka di Hudaibiyah. Ketika tersiar kabar Utsman bin Affan dibunuh, para sahabat berbaiat di bawah pohon (Baiat Ridwan), dan Allah memuji mereka (QS. Al-Fath: 18).',
        },
        {
          t: 'p',
          text: 'Perjanjian disepakati: kaum muslimin pulang tahun itu dan baru berumrah tahun berikutnya, gencatan senjata sepuluh tahun, dan orang Makkah yang lari ke Madinah harus dikembalikan. Umar merasa berat menerima syarat-syarat itu, namun Nabi ﷺ menegaskan bahwa beliau adalah Rasul Allah yang tidak akan bermaksiat kepada-Nya (HR. Bukhari no. 2731–2732).',
        },
        {
          t: 'dalil',
          arabic: 'إِنَّا فَتَحْنَا لَكَ فَتْحًا مُّبِينًا',
          text: '“Sesungguhnya Kami telah memberimu kemenangan yang nyata.” Ayat ini turun dalam perjalanan pulang dari Hudaibiyah.',
          ref: 'QS. Al-Fath: 1; HR. Bukhari no. 4177',
        },
        { t: 'h', text: 'Dakwah ke luar Jazirah' },
        {
          t: 'p',
          text: 'Masa damai dimanfaatkan untuk berdakwah. Nabi ﷺ mengirim surat kepada para penguasa: Heraklius di Romawi, Kisra di Persia, Al-Muqauqis di Mesir, An-Najasyi di Habasyah, dan lainnya. Heraklius sempat bertanya panjang kepada Abu Sufyan tentang Nabi ﷺ dan mengakui tanda-tanda kenabian beliau, tetapi tidak beriman karena takut kehilangan kerajaan (HR. Bukhari no. 7).',
        },
      ],
      lessons: [
        'Yang tampak sebagai kekalahan bisa menjadi kemenangan; jumlah yang masuk Islam setelah Hudaibiyah berlipat ganda.',
        'Taat kepada Allah dan Rasul-Nya meski hati belum memahami hikmahnya.',
        'Perdamaian membuka jalan dakwah yang lebih luas daripada peperangan.',
      ],
    },
    {
      id: 'khaibar-mutah',
      title: 'Khaibar, Umrah Qadha, dan Mu’tah',
      subtitle: 'Benteng Yahudi utara dan pertempuran pertama melawan Romawi',
      period: 'Tahun 7 – 8 H',
      blocks: [
        {
          t: 'p',
          text: 'Khaibar, kumpulan benteng Yahudi sekitar 150 km di utara Madinah, menjadi pusat persekongkolan melawan kaum muslimin. Pada awal 7 H Nabi ﷺ mengepungnya dan menaklukkannya benteng demi benteng.',
        },
        {
          t: 'dalil',
          text: 'Nabi ﷺ bersabda: “Sungguh besok aku akan memberikan panji ini kepada seorang laki-laki yang mencintai Allah dan Rasul-Nya, dan Allah serta Rasul-Nya mencintainya; Allah akan memberikan kemenangan melalui tangannya.” Esoknya panji diberikan kepada Ali bin Abi Thalib.',
          ref: 'HR. Bukhari no. 3701, Muslim no. 2406',
        },
        {
          t: 'p',
          text: 'Di Khaibar seorang wanita Yahudi menghadiahkan daging kambing beracun kepada Nabi ﷺ (HR. Bukhari no. 3169). Pada Dzulqa’dah 7 H, sesuai Perjanjian Hudaibiyah, beliau dan para sahabat menunaikan umrah qadha’ dan tinggal tiga hari di Makkah.',
        },
        { t: 'h', text: 'Mu’tah' },
        {
          t: 'dalil',
          text: 'Pada 8 H Nabi ﷺ mengirim pasukan ke Mu’tah (Yordania sekarang) dan berpesan: “Jika Zaid gugur maka Ja’far, dan jika Ja’far gugur maka Abdullah bin Rawahah.” Ketiganya gugur, lalu panji dipegang Khalid bin Al-Walid. Nabi ﷺ mengabarkan peristiwa itu di Madinah dengan air mata berlinang dan menyebut Khalid “salah satu pedang Allah”.',
          ref: 'HR. Bukhari no. 4261–4262',
        },
      ],
      lessons: [
        'Cinta kepada Allah dan Rasul-Nya adalah sebab kemuliaan dan kemenangan.',
        'Menepati janji, termasuk perjanjian dengan musuh, adalah akhlak Islam.',
        'Kepemimpinan yang disiapkan berlapis menjaga pasukan tetap utuh di saat genting.',
      ],
    },
    {
      id: 'fathu-makkah',
      title: 'Fathu Makkah',
      subtitle: 'Kembali ke kota kelahiran sebagai pemenang yang pemaaf',
      period: 'Ramadhan 8 H',
      blocks: [
        {
          t: 'p',
          text: 'Quraisy dan sekutunya, Bani Bakr, menyerang Bani Khuza’ah yang bersekutu dengan kaum muslimin, sehingga Perjanjian Hudaibiyah batal. Nabi ﷺ berangkat dengan sekitar sepuluh ribu pasukan di bulan Ramadhan (HR. Bukhari no. 4276) dan merahasiakan tujuannya agar Makkah dapat dimasuki tanpa pertumpahan darah.',
        },
        {
          t: 'p',
          text: 'Abu Sufyan, pemimpin Quraisy, masuk Islam sebelum pasukan memasuki kota. Nabi ﷺ mengumumkan bahwa siapa yang masuk rumah Abu Sufyan, menutup pintu rumahnya, atau masuk Masjidil Haram, ia aman (HR. Muslim no. 1780). Beliau memasuki Makkah dengan menundukkan kepala di atas tunggangannya sebagai tanda tawadhu’ (sirah).',
        },
        {
          t: 'dalil',
          arabic: 'جَاءَ الْحَقُّ وَزَهَقَ الْبَاطِلُ ۚ إِنَّ الْبَاطِلَ كَانَ زَهُوقًا',
          text: 'Nabi ﷺ memasuki Masjidil Haram yang dikelilingi 360 berhala, lalu menusuknya satu per satu dengan tongkat sambil membaca: “Kebenaran telah datang dan kebatilan telah lenyap. Sesungguhnya kebatilan itu pasti lenyap.”',
          ref: 'HR. Bukhari no. 4287, Muslim no. 1781; QS. Al-Isra’: 81',
        },
        {
          t: 'p',
          text: 'Beliau masuk ke dalam Ka’bah, menghapus gambar-gambar di dalamnya, lalu Bilal mengumandangkan adzan di atas Ka’bah. Penduduk Makkah yang dahulu mengusir dan memerangi beliau dimaafkan secara umum, dan berbondong-bondong masuk Islam (sirah).',
        },
      ],
      lessons: [
        'Kemenangan sejati disambut dengan tawadhu’ dan syukur, bukan kesombongan.',
        'Memaafkan di saat mampu membalas melunakkan hati musuh.',
        'Tauhid adalah tujuan utama: hal pertama yang dibersihkan adalah berhala di sekitar Ka’bah.',
      ],
    },
    {
      id: 'hunain',
      title: 'Hunain, Thaif, dan Ji’ranah',
      subtitle: 'Ujian jumlah yang banyak',
      period: 'Syawal – Dzulqa’dah 8 H',
      blocks: [
        {
          t: 'dalil',
          arabic: 'وَيَوْمَ حُنَيْنٍ ۙ إِذْ أَعْجَبَتْكُمْ كَثْرَتُكُمْ فَلَمْ تُغْنِ عَنكُمْ شَيْئًا',
          text: '“Dan (ingatlah) Perang Hunain, ketika kalian merasa bangga dengan jumlah kalian yang banyak, tetapi jumlah itu sama sekali tidak berguna bagi kalian.”',
          ref: 'QS. At-Taubah: 25',
        },
        {
          t: 'p',
          text: 'Kabilah Hawazin dan Tsaqif berhimpun menyerang kaum muslimin yang berjumlah sekitar dua belas ribu. Mereka menyergap dari balik lembah sehingga banyak pasukan muslim berlarian. Nabi ﷺ tetap teguh di atas bighalnya sambil berseru, “Aku adalah Nabi, bukan dusta; aku adalah putra Abdul Muththalib” (HR. Bukhari no. 2864, Muslim no. 1776). Al-‘Abbas memanggil para sahabat, mereka kembali, dan Allah memberi kemenangan.',
        },
        {
          t: 'p',
          text: 'Sisa pasukan Tsaqif bertahan di benteng Thaif dan dikepung, kemudian Nabi ﷺ menghentikan pengepungan (HR. Bukhari no. 4325). Di Ji’ranah beliau membagi ghanimah yang sangat besar, mendahulukan para pemuka yang baru masuk Islam untuk melunakkan hati mereka, lalu berumrah dari sana.',
        },
        {
          t: 'dalil',
          text: 'Sebagian pemuda Anshar merasa tidak mendapat bagian. Nabi ﷺ mengumpulkan mereka dan bersabda: “Tidakkah kalian ridha orang-orang pulang membawa kambing dan unta, sedangkan kalian pulang membawa Nabi ke rumah kalian?” Mereka pun menangis dan berkata, “Kami ridha.”',
          ref: 'HR. Bukhari no. 4330, Muslim no. 1061',
        },
      ],
      lessons: [
        'Bangga dengan jumlah dan kekuatan diri adalah sebab kekalahan.',
        'Keberanian pemimpin di saat genting mengembalikan kepercayaan pasukan.',
        'Harta dunia kecil nilainya dibanding kedekatan dengan Rasulullah ﷺ.',
      ],
    },
    {
      id: 'tabuk',
      title: 'Perang Tabuk',
      subtitle: 'Ujian kejujuran di masa sulit',
      period: 'Rajab 9 H',
      blocks: [
        {
          t: 'p',
          text: 'Terdengar kabar Romawi menghimpun pasukan di utara. Nabi ﷺ menyeru kaum muslimin berangkat ke Tabuk di musim panas yang terik, saat buah-buahan hampir dipanen dan perbekalan sulit. Pasukan ini disebut Jaisyul ‘Usrah, pasukan masa sulit, dengan sekitar tiga puluh ribu orang (sirah).',
        },
        {
          t: 'p',
          text: 'Para sahabat berlomba berinfak. Utsman bin Affan membiayai perlengkapan pasukan dalam jumlah sangat besar hingga Nabi ﷺ bersabda, “Tidak ada yang membahayakan Utsman apa pun yang ia lakukan setelah hari ini” (HR. Tirmidzi no. 3701; dihasankan Tirmidzi). Pasukan tinggal di Tabuk sekitar dua puluh hari tanpa terjadi pertempuran, dan beberapa kabilah perbatasan berdamai dengan kaum muslimin.',
        },
        {
          t: 'dalil',
          text: 'Ka’b bin Malik, salah satu dari tiga sahabat yang tertinggal tanpa uzur, memilih berkata jujur kepada Nabi ﷺ dan tidak membuat alasan seperti orang-orang munafik. Mereka didiamkan selama lima puluh hari hingga bumi terasa sempit, lalu Allah menerima taubat mereka.',
          ref: 'HR. Bukhari no. 4418, Muslim no. 2769; QS. At-Taubah: 117–118',
        },
      ],
      lessons: [
        'Kejujuran menyelamatkan meski pahit; dusta mungkin menyenangkan sesaat tetapi membinasakan.',
        'Berinfak di saat sulit lebih besar nilainya.',
        'Kesempatan beramal bisa hilang karena menunda-nunda.',
      ],
    },
    {
      id: 'tahun-delegasi',
      title: 'Tahun Delegasi dan Haji Abu Bakar',
      subtitle: 'Kabilah-kabilah Arab datang memeluk Islam',
      period: 'Tahun 9 H',
      blocks: [
        {
          t: 'dalil',
          arabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ ﴿١﴾ وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا',
          text: '“Apabila telah datang pertolongan Allah dan kemenangan, dan engkau melihat manusia masuk agama Allah berbondong-bondong.”',
          ref: 'QS. An-Nashr: 1–2',
        },
        {
          t: 'p',
          text: 'Setelah Fathu Makkah dan Tabuk, utusan berbagai kabilah datang ke Madinah untuk menyatakan keislaman dan belajar agama, di antaranya Tsaqif dari Thaif, Bani Tamim, ‘Abdul Qais, dan utusan-utusan dari Yaman. Tahun ini dikenal sebagai ‘Amul Wufud, tahun delegasi (sirah).',
        },
        {
          t: 'dalil',
          text: 'Pada musim haji tahun 9 H, Abu Bakar memimpin jamaah haji. Ia mengutus orang-orang untuk mengumumkan di Mina: “Setelah tahun ini tidak boleh lagi orang musyrik berhaji, dan tidak boleh thawaf di Ka’bah dalam keadaan telanjang.”',
          ref: 'HR. Bukhari no. 369, Muslim no. 1347',
        },
      ],
      lessons: [
        'Kemenangan dakwah yang hakiki adalah ketika manusia menerima Islam dengan sukarela.',
        'Ibadah harus disucikan dari praktik syirik dan jahiliah.',
        'Para utusan pulang sebagai da’i bagi kaumnya: belajar lalu mengajarkan.',
      ],
    },
    {
      id: 'haji-wada',
      title: 'Haji Wada’',
      subtitle: 'Satu-satunya haji Nabi ﷺ dan khutbah perpisahan',
      period: 'Dzulhijjah 10 H',
      blocks: [
        {
          t: 'p',
          text: 'Nabi ﷺ mengumumkan akan berhaji, dan puluhan ribu orang datang ke Madinah untuk ikut serta. Beliau berihram dari Dzulhulaifah dan menunaikan manasik dengan sempurna. Jabir bin Abdillah meriwayatkan rincian haji ini dalam hadits yang panjang, yang menjadi rujukan utama manasik haji (HR. Muslim no. 1218).',
        },
        {
          t: 'dalil',
          arabic: 'إِنَّ دِمَاءَكُمْ وَأَمْوَالَكُمْ حَرَامٌ عَلَيْكُمْ كَحُرْمَةِ يَوْمِكُمْ هَذَا فِي شَهْرِكُمْ هَذَا فِي بَلَدِكُمْ هَذَا',
          text: 'Di Arafah beliau berkhutbah: “Sesungguhnya darah dan harta kalian haram atas kalian, seperti haramnya hari kalian ini, di bulan kalian ini, di negeri kalian ini.” Beliau menghapus riba dan tuntutan darah jahiliah, berpesan agar bertakwa kepada Allah dalam urusan wanita, dan meninggalkan Kitabullah sebagai pegangan agar umatnya tidak tersesat.',
          ref: 'HR. Muslim no. 1218',
        },
        {
          t: 'dalil',
          arabic: 'الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ وَأَتْمَمْتُ عَلَيْكُمْ نِعْمَتِي وَرَضِيتُ لَكُمُ الْإِسْلَامَ دِينًا',
          text: '“Pada hari ini telah Aku sempurnakan untuk kalian agama kalian, telah Aku cukupkan nikmat-Ku bagi kalian, dan telah Aku ridhai Islam sebagai agama kalian.” Umar menjelaskan bahwa ayat ini turun pada hari Jumat ketika Nabi ﷺ wukuf di Arafah.',
          ref: 'QS. Al-Ma’idah: 3; HR. Bukhari no. 45, Muslim no. 3017',
        },
        {
          t: 'p',
          text: 'Saat melontar jumrah, beliau bersabda, “Ambillah manasik kalian dariku, karena aku tidak tahu, barangkali aku tidak berhaji lagi setelah hajiku ini” (HR. Muslim no. 1297).',
        },
      ],
      lessons: [
        'Ibadah haji dan umrah harus mengikuti tuntunan Nabi ﷺ.',
        'Kehormatan darah, harta, dan kehormatan sesama muslim adalah pesan besar perpisahan.',
        'Agama telah sempurna; tidak perlu ditambah dengan amalan baru.',
      ],
    },
    {
      id: 'wafat',
      title: 'Wafatnya Rasulullah ﷺ',
      subtitle: '“Ya Allah, (aku memilih) Ar-Rafiqul A’la”',
      period: 'Rabi’ul Awwal 11 H (632 M)',
      blocks: [
        {
          t: 'p',
          text: 'Sepulang dari haji wada’, Nabi ﷺ mulai sakit. Beliau meminta izin istri-istrinya untuk dirawat di rumah Aisyah. Ketika tidak mampu keluar, beliau memerintahkan, “Perintahkan Abu Bakar agar mengimami manusia” (HR. Bukhari no. 664, Muslim no. 418).',
        },
        {
          t: 'p',
          text: 'Di antara wasiat terakhir beliau: “Jagalah shalat, jagalah shalat, dan (berbuat baiklah kepada) budak-budak kalian” (HR. Abu Dawud no. 5156, Ibnu Majah no. 1625; dishahihkan Al-Albani).',
        },
        {
          t: 'dalil',
          arabic: 'اللَّهُمَّ الرَّفِيقَ الْأَعْلَى',
          text: 'Aisyah menuturkan bahwa beliau wafat dalam keadaan bersandar di dadanya. Beliau mengangkat pandangan dan berkata, “Ya Allah, (aku memilih) teman yang paling tinggi.”',
          ref: 'HR. Bukhari no. 4463, Muslim no. 2444',
        },
        {
          t: 'p',
          text: 'Beliau wafat pada hari Senin (HR. Bukhari no. 1387) dalam usia 63 tahun (HR. Bukhari no. 3536, Muslim no. 2349) dan dimakamkan di kamar Aisyah, yang kini berada di dalam Masjid Nabawi.',
        },
        {
          t: 'dalil',
          arabic: 'وَمَا مُحَمَّدٌ إِلَّا رَسُولٌ قَدْ خَلَتْ مِن قَبْلِهِ الرُّسُلُ',
          text: 'Para sahabat terguncang, hingga Umar tidak mau menerima kabar itu. Abu Bakar lalu berkhutbah: “Barang siapa menyembah Muhammad, sesungguhnya Muhammad telah wafat. Dan barang siapa menyembah Allah, sesungguhnya Allah Mahahidup dan tidak akan mati.” Lalu ia membaca: “Muhammad hanyalah seorang Rasul; sungguh telah berlalu sebelumnya beberapa rasul…”',
          ref: 'HR. Bukhari no. 3668; QS. Ali ‘Imran: 144',
        },
      ],
      lessons: [
        'Shalat adalah wasiat terakhir; jangan pernah melalaikannya.',
        'Kecintaan kepada Nabi ﷺ diwujudkan dengan mengikuti sunnahnya, karena yang disembah hanyalah Allah yang Mahahidup.',
        'Risalah telah sempurna dan amanah dakwah kini berada di pundak umatnya.',
      ],
    },
  ],
};
