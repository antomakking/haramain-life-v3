/**
 * GET /api/murottal
 * Video tilawah shalat imam Masjidil Haram & Masjid Nabawi dari kanal YouTube
 * di MUROTTAL_SOURCES (tab Video kanal + playlist tambahan), dikelompokkan per imam.
 * Tanpa API key: membaca data awal (ytInitialData) halaman YouTube.
 */
import { MUROTTAL_SOURCES, classifyMurottal, type MurottalVideo } from '../src/data/murottal';

export const config = { runtime: 'edge' };

const HEADERS = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'accept-language': 'en-US,en;q=0.8',
  cookie: 'CONSENT=YES+1; SOCS=CAI',
};

interface RawVideo {
  id: string;
  title: string;
  duration?: string;
}

type Json = unknown;

function text(v: Json): string | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, Json>;
  if (typeof o.simpleText === 'string') return o.simpleText;
  if (typeof o.content === 'string') return o.content;
  if (Array.isArray(o.runs)) return o.runs.map((r) => (r && typeof r === 'object' ? String((r as Record<string, Json>).text ?? '') : '')).join('');
  return undefined;
}

/** Cari semua video (videoRenderer, playlistVideoRenderer, lockupViewModel) di pohon JSON. */
export function collectVideos(root: Json): RawVideo[] {
  const out = new Map<string, RawVideo>();
  const stack: Json[] = [root];
  let guard = 0;
  while (stack.length && guard++ < 500000) {
    const node = stack.pop();
    if (!node || typeof node !== 'object') continue;
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]);
      continue;
    }
    const o = node as Record<string, Json>;
    // Renderer klasik
    if (typeof o.videoId === 'string' && /^[\w-]{11}$/.test(o.videoId) && o.title) {
      const title = text(o.title);
      if (title && !out.has(o.videoId)) {
        out.set(o.videoId, { id: o.videoId, title, duration: text(o.lengthText) });
      }
    }
    // Lockup (tata letak baru YouTube)
    if (typeof o.contentId === 'string' && /^[\w-]{11}$/.test(o.contentId) && o.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') {
      const meta = (o.metadata as Record<string, Json> | undefined)?.lockupMetadataViewModel as Record<string, Json> | undefined;
      const title = text(meta?.title);
      if (title && !out.has(o.contentId)) {
        const m = JSON.stringify(o.contentImage ?? {}).match(/"text":"(\d{1,2}:\d{2}(?::\d{2})?)"/);
        out.set(o.contentId, { id: o.contentId, title, duration: m?.[1] });
      }
    }
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (v && typeof v === 'object') stack.push(v);
    }
  }
  return [...out.values()];
}

export function extractInitialData(html: string): Json | null {
  const m = html.match(/(?:var ytInitialData|window\["ytInitialData"\])\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

async function pageVideos(url: string): Promise<RawVideo[]> {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const data = extractInitialData(await res.text());
  if (!data) throw new Error(`${url}: ytInitialData tidak ditemukan`);
  return collectVideos(data);
}

function hijriKey(v: MurottalVideo): number {
  return v.hijri ? v.hijri[0] * 10000 + v.hijri[1] * 100 + v.hijri[2] : 0;
}

const PRAYER_ORDER = { isha: 6, tarawih: 7, maghrib: 5, asr: 4, jumuah: 3, dhuhr: 3, fajr: 1 } as const;

export default async function handler(): Promise<Response> {
  const jobs = MUROTTAL_SOURCES.flatMap((s) => [
    { channel: s.name, city: s.city, url: `https://www.youtube.com/@${s.handle}/videos` },
    ...s.playlists.map((p) => ({ channel: s.name, city: s.city, url: `https://www.youtube.com/playlist?list=${p}` })),
    ...(s.searches ?? []).map((q) => ({ channel: s.name, city: s.city, url: `https://www.youtube.com/@${s.handle}/search?query=${encodeURIComponent(q)}` })),
  ]);
  const results = await Promise.allSettled(jobs.map((j) => pageVideos(j.url).then((vs) => vs.map((v) => ({ ...v, channel: j.channel, city: j.city })))));

  const seen = new Set<string>();
  const videos: MurottalVideo[] = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    for (const v of r.value) {
      if (seen.has(v.id)) continue;
      seen.add(v.id);
      const c = classifyMurottal(v.id, v.title, v.channel, v.duration);
      if (c && c.city === v.city) videos.push(c);
    }
  }
  // Terbaru dulu (tanggal Hijriah di judul), lalu urutan shalat dalam sehari
  videos.sort((a, b) => hijriKey(b) - hijriKey(a) || (PRAYER_ORDER[b.prayer ?? 'fajr'] ?? 0) - (PRAYER_ORDER[a.prayer ?? 'fajr'] ?? 0));
  const errors = results.flatMap((r) => (r.status === 'rejected' ? [String(r.reason?.message ?? r.reason)] : []));

  return new Response(JSON.stringify({ videos, errors, generated_at: new Date().toISOString() }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': videos.length ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'public, s-maxage=60',
    },
  });
}
