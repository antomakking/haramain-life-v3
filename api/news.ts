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
  en: '(Haram OR "Grand Mosque" OR "Prophet\'s Mosque" OR Umrah OR Hajj OR Makkah OR Madinah OR "Two Holy Mosques")',
  ar: '("المسجد الحرام" OR "المسجد النبوي" OR العمرة OR الحج OR الحرمين OR "مكة المكرمة" OR "المدينة المنورة")',
} as const;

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
  const q = `${TOPICS[lang]} (${sites}) when:14d`;
  const feedUrl = `https://news.google.com/rss/search?${new URLSearchParams({ q, ...LOCALE[lang] })}`;
  try {
    const res = await fetch(feedUrl, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/3.0)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = parseRss(await res.text())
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
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=60' },
    });
  }
}
