/**
 * GET /api/news?lang=id|en
 * Berita terbaru seputar Masjidil Haram, Masjid Nabawi, umrah & haji dari Google News RSS.
 */
import { parseRss } from './_feeds';

export const config = { runtime: 'edge' };

const QUERIES = {
  id: { q: '"Masjidil Haram" OR "Masjid Nabawi" OR umrah OR "ibadah haji"', hl: 'id', gl: 'ID', ceid: 'ID:id' },
  en: { q: '"Grand Mosque" Makkah OR "Prophet\'s Mosque" OR Umrah OR Hajj', hl: 'en-US', gl: 'US', ceid: 'US:en' },
} as const;

export default async function handler(req: Request): Promise<Response> {
  const lang = new URL(req.url).searchParams.get('lang') === 'en' ? 'en' : 'id';
  const p = QUERIES[lang];
  const feedUrl = `https://news.google.com/rss/search?${new URLSearchParams({ q: `${p.q} when:14d`, hl: p.hl, gl: p.gl, ceid: p.ceid })}`;
  try {
    const res = await fetch(feedUrl, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/3.0)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = parseRss(await res.text())
      .sort((a, b) => b.published.localeCompare(a.published))
      .slice(0, 30);
    return new Response(JSON.stringify({ items, generated_at: new Date().toISOString() }), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=1800, stale-while-revalidate=86400' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ items: [], error: String((e as Error).message ?? e) }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=60' },
    });
  }
}
