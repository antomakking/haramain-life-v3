/**
 * Klasifikasi tempat dari OpenStreetMap untuk halaman Hotel & Kuliner.
 * Kuliner dikelompokkan menurut asal masakan dari tag `cuisine`, nama tempat
 * (Latin & Arab), dan jenis tempat (restoran, cepat saji, kafe).
 */
export type FoodGroup =
  | 'indonesia'
  | 'asia_tenggara'
  | 'india'
  | 'arab'
  | 'turki'
  | 'western'
  | 'cina'
  | 'jepang'
  | 'korea'
  | 'seafood'
  | 'kafe'
  | 'cepat_saji'
  | 'lainnya';

export const FOOD_GROUPS: { value: FoodGroup; id: string; en: string }[] = [
  { value: 'indonesia', id: 'Indonesia', en: 'Indonesian' },
  { value: 'asia_tenggara', id: 'Melayu & Asia Tenggara', en: 'Malay & SE Asian' },
  { value: 'india', id: 'India & Pakistan', en: 'Indian & Pakistani' },
  { value: 'arab', id: 'Arab & Timur Tengah', en: 'Arab & Middle Eastern' },
  { value: 'turki', id: 'Turki', en: 'Turkish' },
  { value: 'western', id: 'Western', en: 'Western' },
  { value: 'cina', id: 'Cina', en: 'Chinese' },
  { value: 'jepang', id: 'Jepang', en: 'Japanese' },
  { value: 'korea', id: 'Korea', en: 'Korean' },
  { value: 'seafood', id: 'Seafood', en: 'Seafood' },
  { value: 'kafe', id: 'Kafe & Dessert', en: 'Cafés & desserts' },
  { value: 'cepat_saji', id: 'Cepat saji', en: 'Fast food' },
  { value: 'lainnya', id: 'Lainnya', en: 'Other' },
];

interface Classifiable {
  name: string;
  name_en?: string | null;
  name_ar?: string | null;
  type: string;
  cuisine: string | null;
}

const RULES: [FoodGroup, RegExp, RegExp][] = [
  // [kelompok, pola tag cuisine, pola nama]
  [
    'indonesia',
    /indonesian|padang|sundanese|javanese|balinese|betawi/,
    /indonesia|إندونيسي|اندونيسي|padang|bakso|soto\b|nasi |warung|priangan|sunda|jawa|betawi|rendang|ayam penyet|mie ayam|sate\b/,
  ],
  ['asia_tenggara', /malaysian|malay|thai|vietnamese|filipino|singaporean/, /malaysia|ماليزي|melayu|thai|تايلاند|vietnam|filipin|asia tenggara|جنوب شرق آسيا|lagenda/],
  [
    'india',
    /indian|pakistani|kerala|bangladeshi|sri_lankan|afghan|nepali|biryani|tandoori|hyderabadi/,
    /india|هندي|hindi|pakistan|باكستان|biryani|برياني|kerala|tandoor|bangla|dhaka|داكا|afghan|افغان|افعاني|panoor|taj\b|dastarkhan|south asian/,
  ],
  ['turki', /turkish|doner|döner|iskender/, /turk|türk|تركي|istanbul|اسطنبول|trabzon|doner|döner|iskender|saray/],
  ['korea', /korean/, /korea|كوري/],
  ['jepang', /japanese|sushi|ramen/, /japan|ياباني|sushi|سوشي|ramen/],
  ['cina', /chinese|china|cantonese|dim_sum/, /chin|صيني|canton|كانتون/],
  [
    'arab',
    /arab|regional|saudi|lebanese|syrian|yemeni|mandi|bukhari|kabsa|shawarma|middle_eastern|egyptian|hadram|lebanon|kebab|grill|falafel|mutabbaq|jordanian|palestinian|iraqi|moroccan/,
    /بخاري|bukhari|مندي|mandi|كبسة|kabsa|شاورما|shawarma|shawerma|مطبق|يمني|yemen|حضرم|hadram|شام|sham|لبنان|leban|سوري|syri|مشويات|kebab|كباب|طعمية|فلافل|فول|tamees|تميس|zaatar|زعتر|adan|عدن|abu |ابو /,
  ],
  ['seafood', /seafood|fish/, /سمك|أسماك|اسماك|بحري|بحريه|fish|seafood|استاكوز|lobster/],
  ['western', /american|burger|pizza|italian|steak|french|mexican|sandwich|hot_dog|pasta|western|international|european|british/, /pizza|بيتزا|burger|برجر|برقر|five guys|فايف|hardee|هارديز|mcdonald|ماكدونالد|steak|grill house|italian|al forno|sbarro|domino|subway|kudu|كودو|papa john/],
  ['kafe', /coffee|cafe|dessert|donut|ice_cream|juice|cake|tea|bakery|pastry|waffle|crepe/, /caf[eé]|coffee|كوفي|كافي|قهوة|حلويات|sweets|tea lounge|dunkin|دانكن|starbucks|ستاربكس|tim hortons|bakery|مخبز/],
  ['cepat_saji', /chicken|fast_food|broast|fried_chicken/, /broast|بروست|البيك|al ?baik|kfc|كنتاكي|chicken|دجاج|fast ?food/],
];

/** Kelompok masakan sebuah tempat makan. */
export function foodGroup(p: Classifiable): FoodGroup {
  const cuisine = (p.cuisine ?? '').toLowerCase();
  const name = [p.name, p.name_en, p.name_ar].filter(Boolean).join(' ').toLowerCase();
  // Tag cuisine lebih dipercaya; cocokkan tag dulu, baru nama
  for (const [g, c] of RULES) if (cuisine && c.test(cuisine)) return g;
  for (const [g, , n] of RULES) if (n.test(name)) return g;
  if (p.type === 'cafe') return 'kafe';
  if (p.type === 'fast_food') return 'cepat_saji';
  return 'lainnya';
}

export type HotelGroup = 'hotel' | 'apartemen' | 'penginapan';

export const HOTEL_GROUPS: { value: HotelGroup; id: string; en: string }[] = [
  { value: 'hotel', id: 'Hotel', en: 'Hotels' },
  { value: 'apartemen', id: 'Apartemen', en: 'Apartments' },
  { value: 'penginapan', id: 'Penginapan & hostel', en: 'Guest houses & hostels' },
];

export function hotelGroup(type: string): HotelGroup {
  if (type === 'apartment') return 'apartemen';
  if (type === 'hotel') return 'hotel';
  return 'penginapan';
}
