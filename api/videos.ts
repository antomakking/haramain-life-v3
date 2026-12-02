/**
 * GET /api/videos?h=twjehDM,wmngovksa
 * Video terbaru dari kanal YouTube resmi (feed RSS YouTube, tanpa API key).
 * Hanya handle yang ada di daftar putih VIDEO_CHANNELS yang diproses.
 */
import { VIDEO_CHANNELS } from '../src/data/videoChannels';
import { findChannelId, parseYouTubeFeed, type FeedVideo } from './_feeds';

export const config = { runtime: 'edge' };

const HEADERS = {
  'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/3.0; +https://haramain-life-v3.vercel.app)',
  'accept-language': 'en-US,en;q=0.8',
  cookie: 'CONSENT=YES+1; SOCS=CAI',
};

async function videosFor(handle: string): Promise<FeedVideo[]> {
  const page = await fetch(`https://www.youtube.com/@${encodeURIComponent(handle)}`, { headers: HEADERS });
  if (!page.ok) throw new Error(`kanal ${handle}: HTTP ${page.status}`);
  const channelId = findChannelId(await page.text());
  if (!channelId) throw new Error(`kanal ${handle}: ID tidak ditemukan`);
  const feed = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, { headers: HEADERS });
  if (!feed.ok) throw new Error(`feed ${handle}: HTTP ${feed.status}`);
  return parseYouTubeFeed(await feed.text(), handle);
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const allowed = new Set(VIDEO_CHANNELS.map((c) => c.handle.toLowerCase()));
  const handles = (url.searchParams.get('h') ?? '')
    .split(',')
    .map((h) => h.trim().replace(/^@/, ''))
    .filter((h) => allowed.has(h.toLowerCase()))
    .slice(0, 8);

  const results = await Promise.allSettled(handles.map(videosFor));
  const videos = results
    .flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
    .sort((a, b) => b.published.localeCompare(a.published))
    .slice(0, 60);
  const errors = results.flatMap((r) => (r.status === 'rejected' ? [String(r.reason?.message ?? r.reason)] : []));

  return new Response(JSON.stringify({ videos, errors, generated_at: new Date().toISOString() }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // Cache di CDN Vercel 30 menit, tetap disajikan (basi) sampai 1 hari sambil diperbarui
      'cache-control': errors.length && !videos.length ? 'public, s-maxage=60' : 'public, s-maxage=1800, stale-while-revalidate=86400',
    },
  });
}
