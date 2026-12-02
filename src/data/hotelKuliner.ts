/**
 * Hotel & kuliner di sekitar Masjidil Haram dan Masjid Nabawi.
 * Koordinat diambil dan dicek langsung di Google Maps (Desember 2026).
 * Harga, jam buka, dan kelas hotel dapat berubah — selalu cek sebelum berangkat.
 * Daftar ini bukan iklan dan tidak berbayar.
 */
import type { City } from '../lib/prayer';

export type PlaceKind = 'hotel' | 'kuliner';

export interface Place {
  id: string;
  city: City;
  kind: PlaceKind;
  name: string;
  arabic?: string;
  /** Kategori singkat, mis. "Hotel bintang 5" atau "Masakan Indonesia". */
  category: string;
  /** Kelas harga relatif: 1 = hemat, 2 = menengah, 3 = premium. */
  tier?: 1 | 2 | 3;
  area: string;
  desc: string;
  tips?: string[];
  coords: [number, number];
}

/** Titik acuan jarak: Ka'bah dan Masjid Nabawi. */
export const HARAM_POINT: Record<City, [number, number]> = {
  makkah: [21.422487, 39.826206],
  madinah: [24.467215, 39.610885],
};

export const PLACES: Place[] = [
  // ===================== HOTEL MAKKAH =====================
  {
    id: 'fairmont-makkah',
    city: 'makkah',
    kind: 'hotel',
    name: 'Makkah Clock Royal Tower, A Fairmont Hotel',
    arabic: 'فندق فيرمونت برج الساعة',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Menara Jam, kompleks Abraj Al-Bait',
    desc: 'Berada di menara jam ikonik Abraj Al-Bait, tepat di seberang pelataran selatan Masjidil Haram. Sebagian kamar menghadap Ka’bah.',
    tips: ['Akses langsung ke pelataran Haram', 'Pusat belanja & food court di lantai bawah'],
    coords: [21.41805, 39.825567],
  },
  {
    id: 'swissotel-makkah',
    city: 'makkah',
    kind: 'hotel',
    name: 'Swissôtel Makkah',
    arabic: 'فندق سويس أوتيل مكة',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Kompleks Abraj Al-Bait',
    desc: 'Bagian dari kompleks Abraj Al-Bait di sisi selatan Masjidil Haram; cukup berjalan kaki beberapa menit ke pelataran masjid.',
    coords: [21.4188257, 39.8268872],
  },
  {
    id: 'swissotel-maqam',
    city: 'makkah',
    kind: 'hotel',
    name: 'Swissôtel Al Maqam Makkah',
    arabic: 'فندق سويس أوتيل المقام',
    category: 'Hotel di Abraj Al-Bait',
    tier: 3,
    area: 'Kompleks Abraj Al-Bait',
    desc: 'Hotel di kompleks Abraj Al-Bait yang sebagian kamarnya menghadap Ka’bah, dekat Gerbang Raja Abdulaziz.',
    coords: [21.4193199, 39.82421],
  },
  {
    id: 'pullman-zamzam-makkah',
    city: 'makkah',
    kind: 'hotel',
    name: 'Pullman ZamZam Makkah',
    arabic: 'فندق بولمان زمزم مكة',
    category: 'Hotel di Abraj Al-Bait',
    tier: 3,
    area: 'Menara Zamzam, kompleks Abraj Al-Bait',
    desc: 'Hotel di Menara Zamzam, kompleks Abraj Al-Bait; sekitar 5 menit berjalan kaki ke Masjidil Haram dan Ka’bah.',
    coords: [21.419688, 39.823687],
  },
  {
    id: 'hilton-suites-jabal-omar',
    city: 'makkah',
    kind: 'hotel',
    name: 'Hilton Suites Jabal Omar Makkah',
    arabic: 'فندق هيلتون سويتس جبل عمر',
    category: 'Hotel tipe suite',
    tier: 3,
    area: 'Kawasan Jabal Omar, sisi barat Haram',
    desc: 'Hotel tipe suite di kawasan pengembangan Jabal Omar, sisi barat Masjidil Haram; cocok untuk keluarga.',
    coords: [21.4211835, 39.8216839],
  },
  {
    id: 'hyatt-jabal-omar',
    city: 'makkah',
    kind: 'hotel',
    name: 'Jabal Omar Hyatt Regency Makkah',
    arabic: 'فندق حياة ريجنسي جبل عمر',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Kawasan Jabal Omar, sisi barat Haram',
    desc: 'Hotel bintang 5 di kawasan Jabal Omar dengan akses jalan kaki ke Masjidil Haram melalui sisi barat.',
    coords: [21.420649, 39.821693],
  },
  {
    id: 'sheraton-jabal-kaaba',
    city: 'makkah',
    kind: 'hotel',
    name: 'Sheraton Makkah Jabal Al Kaaba',
    arabic: 'فندق شيراتون مكة جبل الكعبة',
    category: 'Hotel bintang 4',
    tier: 2,
    area: 'Jabal Al-Ka’bah, barat laut Haram',
    desc: 'Hotel bintang 4 di bukit Jabal Al-Ka’bah, sekitar 600–700 m dari Masjidil Haram; sebagian kamar menghadap masjid.',
    coords: [21.425969, 39.819486],
  },
  {
    id: 'azka-maqam',
    city: 'makkah',
    kind: 'hotel',
    name: 'Azka Al Maqam',
    arabic: 'فندق أزكى المقام',
    category: 'Hotel bintang 4',
    tier: 2,
    area: 'Ajyad, selatan Haram',
    desc: 'Pilihan kelas menengah di kawasan Ajyad, hanya beberapa ratus meter dari Masjidil Haram melalui jalur pejalan kaki.',
    coords: [21.4201089, 39.8280633],
  },
  {
    id: 'emaar-khalil',
    city: 'makkah',
    kind: 'hotel',
    name: 'Emaar Al Khalil Hotel',
    arabic: 'فندق إعمار الخليل',
    category: 'Hotel bintang 3',
    tier: 1,
    area: 'Sisi selatan, ±1 km dari Haram',
    desc: 'Pilihan lebih hemat sekitar 1 km di selatan Masjidil Haram; cocok bagi yang tidak keberatan berjalan kaki lebih jauh.',
    coords: [21.4139408, 39.8223143],
  },

  // ===================== HOTEL MADINAH =====================
  {
    id: 'intercontinental-dar-iman',
    city: 'madinah',
    kind: 'hotel',
    name: 'InterContinental Dar Al Iman Madinah',
    arabic: 'فندق إنتركونتيننتال دار الإيمان',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Area sentral, utara Masjid Nabawi',
    desc: 'Hotel mewah di area sentral sisi utara, hanya beberapa langkah dari pelataran Masjid Nabawi.',
    coords: [24.471414, 39.60872],
  },
  {
    id: 'anwar-madinah',
    city: 'madinah',
    kind: 'hotel',
    name: 'Anwar Al Madinah Mövenpick',
    arabic: 'فندق أنوار المدينة موفنبيك',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Area sentral, utara Masjid Nabawi',
    desc: 'Hotel besar di sisi utara Masjid Nabawi dengan beberapa restoran; dekat pintu-pintu utara masjid.',
    coords: [24.4712972, 39.6077118],
  },
  {
    id: 'madinah-hilton',
    city: 'madinah',
    kind: 'hotel',
    name: 'Madinah Hilton',
    arabic: 'فندق هيلتون المدينة',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Area sentral, timur laut Masjid Nabawi',
    desc: 'Hotel bintang 5 di area sentral sisi timur laut, dekat Gerbang Raja Abdulaziz Masjid Nabawi.',
    coords: [24.4719021, 39.6109279],
  },
  {
    id: 'sofitel-shahd',
    city: 'madinah',
    kind: 'hotel',
    name: 'Sofitel Shahd Al Madinah',
    arabic: 'فندق سوفيتيل شهد المدينة',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Area sentral, utara Masjid Nabawi',
    desc: 'Hotel bintang 5 di area sentral sisi utara, berjalan kaki singkat ke pelataran Masjid Nabawi.',
    coords: [24.4721174, 39.6116892],
  },
  {
    id: 'al-eiman-royal',
    city: 'madinah',
    kind: 'hotel',
    name: 'Al Eiman Royal Hotel',
    arabic: 'فندق الإيمان رويال',
    category: 'Hotel bintang 5',
    tier: 2,
    area: 'Timur laut Masjid Nabawi',
    desc: 'Hotel di sisi timur laut area sentral, sedikit lebih jauh dari pelataran dibanding hotel di baris pertama.',
    coords: [24.4731113, 39.6133502],
  },
  {
    id: 'millennium-taiba',
    city: 'madinah',
    kind: 'hotel',
    name: 'Millennium Taiba Hotel',
    arabic: 'فندق ميلينيوم طيبة',
    category: 'Hotel bintang 5',
    tier: 3,
    area: 'Barat daya Masjid Nabawi',
    desc: 'Hotel bintang 5 di sisi barat daya area sentral, dekat pintu-pintu selatan dan barat Masjid Nabawi.',
    coords: [24.4653268, 39.6067256],
  },
  {
    id: 'madinah-manazeli',
    city: 'madinah',
    kind: 'hotel',
    name: 'Madinah Manazeli Hotel',
    arabic: 'فندق منازلي المدينة',
    category: 'Hotel hemat',
    tier: 1,
    area: 'Selatan Masjid Nabawi, ±250 m',
    desc: 'Pilihan hemat sekitar 250 m di selatan Masjid Nabawi.',
    coords: [24.4651884, 39.6102874],
  },
  {
    id: 'hayah-plaza',
    city: 'madinah',
    kind: 'hotel',
    name: 'Hayah Plaza Hotel',
    arabic: 'فندق حياة بلازا',
    category: 'Hotel hemat',
    tier: 1,
    area: 'Selatan Masjid Nabawi, ±350 m',
    desc: 'Hotel sederhana dengan harga terjangkau, sekitar 350 m dari Masjid Nabawi.',
    coords: [24.4649092, 39.6087944],
  },

  // ===================== KULINER MAKKAH =====================
  {
    id: 'albaik-clock-tower',
    city: 'makkah',
    kind: 'kuliner',
    name: 'Al Baik (Food Court Menara Jam)',
    arabic: 'البيك - برج الساعة',
    category: 'Ayam goreng khas Saudi',
    tier: 1,
    area: 'Food court lantai 4, Menara Jam Abraj Al-Bait',
    desc: 'Restoran cepat saji legendaris asal Jeddah yang terkenal dengan ayam goreng broasted dan saus bawang putihnya. Cabang ini paling dekat dari Masjidil Haram.',
    tips: ['Antre panjang setelah shalat', 'Pesan lewat mesin kios bila tersedia'],
    coords: [21.419199, 39.82506],
  },
  {
    id: 'damba-makkah',
    city: 'makkah',
    kind: 'kuliner',
    name: 'Damba Resto & GraPARI Makkah',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Diamond Tower, kompleks Menara Jam',
    desc: 'Rumah makan masakan Indonesia di kompleks Menara Jam, sekaligus gerai layanan pelanggan GraPARI. Pilihan praktis karena dekat dari Masjidil Haram.',
    coords: [21.4193302, 39.825626],
  },
  {
    id: 'nusantara-makkah',
    city: 'makkah',
    kind: 'kuliner',
    name: 'Restoran Nusantara',
    arabic: 'مطعم نوسنتارا',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Souq Al-Waha lt. 2, Jl. Ibrahim Al-Khalil',
    desc: 'Restoran masakan Indonesia di Jalan Ibrahim Al-Khalil, sekitar 4 km dari Masjidil Haram. Cocok saat rindu masakan rumah.',
    coords: [21.3885124, 39.8091819],
  },
  {
    id: 'gado-gado-makkah',
    city: 'makkah',
    kind: 'kuliner',
    name: 'Gado Gado',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Kawasan barat Makkah',
    desc: 'Restoran masakan Indonesia yang sudah lama dikenal jamaah, sekitar 4 km di barat Masjidil Haram.',
    coords: [21.426637, 39.787331],
  },
  {
    id: 'bali-makkah',
    city: 'makkah',
    kind: 'kuliner',
    name: 'Bali Restaurant',
    arabic: 'مطعم بالي',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Jl. Muhammad Surur As-Sabban',
    desc: 'Restoran masakan Indonesia yang ramai dikunjungi, berada di barat laut kota Makkah.',
    coords: [21.4400038, 39.7844665],
  },

  // ===================== KULINER MADINAH =====================
  {
    id: 'albaik-madinah',
    city: 'madinah',
    kind: 'kuliner',
    name: 'Al Baik (Jl. King Faisal)',
    arabic: 'البيك - طريق الملك فيصل',
    category: 'Ayam goreng khas Saudi',
    tier: 1,
    area: 'Jalan Lingkar King Faisal, tenggara Masjid Nabawi',
    desc: 'Cabang Al Baik terdekat dari Masjid Nabawi di jalan lingkar pertama. Menu andalan: ayam broasted dan udang goreng.',
    tips: ['Ramai setelah Isya'],
    coords: [24.463968, 39.616074],
  },
  {
    id: 'sunda-ansar',
    city: 'madinah',
    kind: 'kuliner',
    name: 'Sunda Restaurant Al Ansar',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Jalan King Faisal, utara Masjid Nabawi',
    desc: 'Rumah makan masakan Sunda dan Indonesia yang buka 24 jam, dekat area sentral Masjid Nabawi.',
    tips: ['Buka 24 jam'],
    coords: [24.4733249, 39.609946],
  },
  {
    id: 'jakarta-madinah',
    city: 'madinah',
    kind: 'kuliner',
    name: 'Jakarta Restaurant & Kabab Al-Madinah',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Jalur pejalan kaki area sentral',
    desc: 'Masakan Indonesia dan kebab di jalur pejalan kaki area sentral, hanya beberapa menit dari Masjid Nabawi.',
    coords: [24.4717836, 39.6121546],
  },
  {
    id: 'new-jawa-madinah',
    city: 'madinah',
    kind: 'kuliner',
    name: 'New Jawa Restaurant',
    category: 'Masakan Indonesia',
    tier: 2,
    area: 'Jalan King Faisal, timur laut Masjid Nabawi',
    desc: 'Rumah makan masakan Jawa dan Indonesia yang buka 24 jam di jalan lingkar pertama.',
    tips: ['Buka 24 jam'],
    coords: [24.4735706, 39.6131312],
  },
  {
    id: 'pasar-kurma-madinah',
    city: 'madinah',
    kind: 'kuliner',
    name: 'Pasar Kurma Madinah (Pasar Sentral)',
    arabic: 'سوق التمور - سوق المدينة المركزي',
    category: 'Pasar kurma',
    tier: 1,
    area: 'Pasar Sentral, Ar-Rabwah',
    desc: 'Kios-kios kurma di Pasar Sentral Madinah dengan pilihan kurma lokal seperti ajwa, sukari, dan safawi. Rasulullah ﷺ bersabda: “Siapa yang setiap pagi makan tujuh butir kurma ‘ajwah, tidak akan dibahayakan racun dan sihir pada hari itu.” (HR. Bukhari no. 5445, Muslim no. 2047)',
    tips: ['Buka 24 jam', 'Boleh mencicipi sebelum membeli', 'Bandingkan harga antarkios'],
    coords: [24.4632112, 39.5825051],
  },
  {
    id: 'pasar-kurma-sentral-baru',
    city: 'madinah',
    kind: 'kuliner',
    name: 'Madinah Central Dates Market',
    arabic: 'سوق المدينة المركزي للتمور',
    category: 'Pasar kurma',
    tier: 1,
    area: 'Tenggara kota, dekat Jalan Lingkar Ketiga',
    desc: 'Pasar kurma pusat yang lebih baru dan luas di tenggara kota (±12 km dari Masjid Nabawi); tempat lelang dan grosir kurma, terutama saat musim panen.',
    coords: [24.4061362, 39.7014108],
  },
];

export const mapsLink = ([lat, lng]: [number, number]) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
export const routeLink = ([lat, lng]: [number, number]) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;

/** Jarak garis lurus (meter) ke titik acuan. */
export function distanceM(a: [number, number], b: [number, number]): number {
  const r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r;
  const dLng = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
