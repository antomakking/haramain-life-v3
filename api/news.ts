/**
 * GET /api/news?lang=en|ar&to=id|en
 * Berita seputar Masjidil Haram, Masjid Nabawi, umrah & haji — HANYA dari
 * kantor berita resmi Arab Saudi (SPA) dan media dalam negeri Saudi.
 * Diambil lewat Google News RSS yang dibatasi ke domain-domain berikut.
 */
import { parseRss, translateMany } from './_feeds';

export const config = { runtime: 'edge' };

/** Domain media Arab Saudi per bahasa. spa.gov.sa = Saudi Press Agency (resmi). */
export const SAUDI_SOURCES = {
  en: ['spa.gov.sa', 'arabnews.com', 'saudigazette.com.sa'],
  ar: ['spa.gov.sa', 'sabq.org', 'okaz.com.sa', 'al-madina.com', 'alriyadh.com', 'alwatan.com.sa', 'almowaten.net'],
} as const;

const TOPICS = {
  en: '("Grand Mosque" OR "Prophet\'s Mosque" OR Umrah OR Hajj OR pilgrims OR worshippers)',
  ar: '("المسجد الحرام" OR "المسجد النبوي" OR العمرة OR الحج OR المعتمرين OR الحجاج)',
} as const;

/**
 * Saringan judul: berita harus menyebut Haramain / ibadah / kajian secara langsung.
 * Gelar "Custodian of the Two Holy Mosques" / "خادم الحرمين الشريفين" dibuang dulu
 * agar ucapan selamat & berita diplomatik Raja tidak ikut lolos.
 */
const RELEVANT = {
  en: /grand mosque|masjid al-?haram|\bharam\b|prophet'?s mosque|nabawi|two holy mosques|haramain|umrah|\bhajj|pilgrim|worshipper|kaaba|ka'bah|zamzam|mataf|rawdah|raudhah|friday sermon|imam of|quran|qur'an|nusuk|\bmina\b|arafat|muzdalifah|jamarat|quba mosque|religious affairs|islamic lesson|scientific lessons/i,
  ar: /المسجد الحرام|الحرم المكي|المسجد النبوي|الحرم النبوي|الحرمين|العمرة|معتمر|المعتمرين|الحج(?!ز)|الحجاج|حجاج|ضيوف الرحمن|الكعبة|زمزم|المطاف|الروضة|خطبة|خطيب|إمام|الدروس|الدرس|القرآن|نسك|منى|عرفات|مزدلفة|الجمرات|قباء|الشؤون الدينية/,
} as const;
const STRIP = /custodian of the two holy mosques|خادم الحرمين الشريفين/gi;

const MAX_AGE_DAYS = 30;
export function isRecent(iso: string, now = Date.now()): boolean {
  const t = Date.parse(iso);
  return Number.isFinite(t) && now - t <= MAX_AGE_DAYS * 86400_000;
}

/** Google News kadang membalas 429; coba lagi dua kali dengan jeda. */
async function fetchWithRetry(url: string): Promise<Response> {
  const delays = [0, 800, 2000];
  let last = 0;
  for (const d of delays) {
    if (d) await new Promise((r) => setTimeout(r, d));
    const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/3.0)', 'accept-language': 'en-US,en;q=0.8' } });
    if (res.ok) return res;
    last = res.status;
    if (res.status !== 429 && res.status < 500) break;
  }
  throw new Error(`HTTP ${last}`);
}

export function isRelevant(title: string, lang: 'en' | 'ar'): boolean {
  return RELEVANT[lang].test(title.replace(STRIP, ' '));
}

const LOCALE = {
  en: { hl: 'en-US', gl: 'US', ceid: 'US:en' },
  ar: { hl: 'ar', gl: 'SA', ceid: 'SA:ar' },
} as const;

export default async function handler(req: Request): Promise<Response> {
  const params = new URL(req.url).searchParams;
  const lang = params.get('lang') === 'ar' ? 'ar' : 'en';
  // Bahasa terjemahan: Indonesia (bawaan) atau Inggris; tidak menerjemahkan ke bahasa yang sama
  const to = params.get('to') === 'en' ? 'en' : 'id';
  const sites = SAUDI_SOURCES[lang].map((d) => `site:${d}`).join(' OR ');
  // "when:" di depan agar tidak terpotong bila kueri panjang
  const q = `when:14d ${TOPICS[lang]} (${sites})`;
  const feedUrl = `https://news.google.com/rss/search?${new URLSearchParams({ q, ...LOCALE[lang] })}`;
  try {
    const res = await fetchWithRetry(feedUrl);
    const items = parseRss(await res.text())
      .filter((i) => isRelevant(i.title, lang) && isRecent(i.published))
      .map((i) => ({ ...i, official: /saudi press agency|spa\b|واس|وكالة الأنباء السعودية/i.test(i.source) }))
      .sort((a, b) => b.published.localeCompare(a.published))
      .slice(0, 40);
    const translated = to === lang ? items.map(() => null) : await translateMany(items.map((i) => i.title), to);
    const withTr = items.map((i, k) => ({ ...i, title_tr: translated[k] }));
    return new Response(JSON.stringify({ items: withTr, lang, to, generated_at: new Date().toISOString() }), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=1800, stale-while-revalidate=86400' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ items: [], error: String((e as Error).message ?? e) }), {
      status: 502,
      // Jangan simpan galat di CDN: biarkan salinan terakhir yang berhasil tetap disajikan
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
}
