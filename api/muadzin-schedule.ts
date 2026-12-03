/**
 * GET /api/muadzin-schedule
 * Jadwal muadzin mingguan Masjidil Haram. Gambar resmi @moathemam dibaca dengan
 * Gemini (GEMINI_API_KEY di Vercel). Hasil di-cache CDN 6 jam.
 */
import {
  MUADZIN_PROMPT,
  MUADZIN_SCHEMA,
  normalizeDays,
  parseMuadzinPosts,
  weekStartAfter,
  type LiveMuadzinWeek,
  type MuadzinPost,
} from '../src/data/muadzinSchedule';

export const config = { runtime: 'edge' };

declare const process: { env: Record<string, string | undefined> };

const CHANNEL = 'moathemam';
const SEARCH = `https://t.me/s/${CHANNEL}?q=${encodeURIComponent('جدول المؤذنين')}`;

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function readWeek(p: MuadzinPost, key: string, model: string): Promise<LiveMuadzinWeek | null> {
  const img = await fetch(p.photo);
  if (!img.ok) return null;
  const mime = img.headers.get('content-type')?.split(';')[0] || 'image/jpeg';
  const data = toBase64(await img.arrayBuffer());
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data } }, { text: MUADZIN_PROMPT }] }],
      generationConfig: { temperature: 0, responseMimeType: 'application/json', responseSchema: MUADZIN_SCHEMA },
    }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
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

export default async function handler(): Promise<Response> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return reply({ error: 'GEMINI_API_KEY belum diatur' }, false);
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  try {
    const page = await fetch(SEARCH, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/1.0)' } });
    if (!page.ok) return reply({ error: `telegram ${page.status}` }, false);
    // Dua pos terbaru: pekan berjalan + pekan berikutnya (diumumkan sebelum Ahad).
    const posts = parseMuadzinPosts(await page.text()).slice(0, 2);
    const weeks = (await Promise.all(posts.map((p) => readWeek(p, key, model).catch(() => null)))).filter(
      (w): w is LiveMuadzinWeek => Boolean(w),
    );
    return reply({ source: `https://t.me/${CHANNEL}`, makkah: weeks }, weeks.length > 0);
  } catch (e) {
    return reply({ error: e instanceof Error ? e.message : 'gagal' }, false);
  }
}
