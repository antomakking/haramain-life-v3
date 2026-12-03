/**
 * GET /api/muadzin-schedule
 * Jadwal muadzin mingguan Masjidil Haram. Gambar resmi @moathemam dibaca dengan
 * Gemini (GEMINI_API_KEY di Vercel). Hasil di-cache CDN 6 jam.
 * Runtime Node (bukan Edge) agar boleh berjalan sampai 60 detik (lihat vercel.json).
 */
import {
  MUADZIN_PROMPT,
  MUADZIN_SCHEMA,
  normalizeDays,
  parseMuadzinPosts,
  weekStartAfter,
  type LiveMuadzinWeek,
  type MuadzinPost,
} from '../src/data/muadzinSchedule.js';

declare const process: { env: Record<string, string | undefined> };

const CHANNEL = 'moathemam';
const SEARCH = `https://t.me/s/${CHANNEL}?q=${encodeURIComponent('جدول المؤذنين')}`;

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Model dicoba berurutan; yang sibuk (503/429) atau tidak tersedia (404) dilewati. */
const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite', 'gemini-flash-lite-latest'];

async function callGemini(models: string[], key: string, body: string): Promise<Response> {
  const errors: string[] = [];
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body,
    });
    if (res.ok) return res;
    const msg = ((await res.json().catch(() => null)) as { error?: { message?: string } } | null)?.error?.message ?? '';
    errors.push(`${model} ${res.status}${msg ? `: ${msg.slice(0, 120)}` : ''}`);
    if (![404, 429, 500, 503].includes(res.status)) break;
  }
  throw new Error(`gemini — ${errors.join(' | ')}`);
}

async function readWeek(p: MuadzinPost, key: string, models: string[]): Promise<LiveMuadzinWeek | null> {
  const img = await fetch(p.photo);
  if (!img.ok) return null;
  const mime = img.headers.get('content-type')?.split(';')[0] || 'image/jpeg';
  const data = toBase64(await img.arrayBuffer());
  const res = await callGemini(
    models,
    key,
    JSON.stringify({
      contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data } }, { text: MUADZIN_PROMPT }] }],
      generationConfig: { temperature: 0, responseMimeType: 'application/json', responseSchema: MUADZIN_SCHEMA },
    }),
  );
  const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = json.candidates?.[0]?.content?.parts?.map((x) => x.text ?? '').join('') ?? '';
  const days = normalizeDays(JSON.parse(text || '{}'));
  if (days.length < 5) return null;
  return { post: p.post, start: weekStartAfter(p.date), caption: p.caption, days };
}

function reply(body: unknown, ok: boolean): Response {
  return new Response(JSON.stringify(body), {
    status: ok ? 200 : 502,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': ok ? 'public, s-maxage=21600, stale-while-revalidate=604800' : 'no-store',
    },
  });
}

/** Pilih pos untuk pekan yang sedang berjalan (waktu Makkah). */
function currentPost(posts: MuadzinPost[]): MuadzinPost | undefined {
  const today = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
  return posts.find((p) => weekStartAfter(p.date) <= today) ?? posts[0];
}

export async function GET(): Promise<Response> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return reply({ error: 'GEMINI_API_KEY belum diatur' }, false);
  const models = [...new Set([process.env.GEMINI_MODEL, ...FALLBACK_MODELS].filter((m): m is string => Boolean(m)))];
  try {
    const page = await fetch(SEARCH, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/1.0)' } });
    if (!page.ok) return reply({ error: `telegram ${page.status}` }, false);
    const post = currentPost(parseMuadzinPosts(await page.text()));
    const week = post ? await readWeek(post, key, models) : null;
    const weeks: LiveMuadzinWeek[] = week ? [week] : [];
    return reply({ source: `https://t.me/${CHANNEL}`, makkah: weeks }, weeks.length > 0);
  } catch (e) {
    return reply({ error: e instanceof Error ? e.message : 'gagal' }, false);
  }
}
