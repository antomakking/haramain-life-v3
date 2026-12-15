/**
 * GET /api/tts?t=<teks Arab>
 * Suara laki-laki untuk frasa Bahasa Arab, dibuat dengan Gemini TTS (GEMINI_API_KEY).
 * Hanya menerima teks yang ada di data frasa aplikasi dan materi Belajar Fusha (mencegah penyalahgunaan kuota).
 * Hasil WAV di-cache CDN & perangkat selama setahun, jadi tiap frasa cukup dibuat sekali.
 */
import * as data from '../src/data/bahasaArab.js';
import { A1 } from '../src/data/fusha/a1.js';
import { A2 } from '../src/data/fusha/a2.js';
import { B1 } from '../src/data/fusha/b1.js';
import { B2 } from '../src/data/fusha/b2.js';
import { C1 } from '../src/data/fusha/c1.js';
import { C2 } from '../src/data/fusha/c2.js';

declare const process: { env: Record<string, string | undefined> };

const VOICE = 'Charon'; // suara laki-laki yang tenang & jelas
const MODELS = ['gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'];

let allowed: Set<string> | null = null;
function allowedTexts(): Set<string> {
  if (allowed) return allowed;
  const set = new Set<string>();
  const walk = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    const r = o as Record<string, unknown>;
    if (typeof r.ar === 'string' && typeof r.lat === 'string') set.add(r.ar.trim());
    Object.values(r).forEach(walk);
  };
  walk(data);
  // Belajar Fusha: kosakata, contoh, baris percakapan ({ ar }) dan paragraf bacaan ({ ar: [...] })
  const walkFusha = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walkFusha);
    const r = o as Record<string, unknown>;
    if (typeof r.ar === 'string') set.add(r.ar.trim());
    else if (Array.isArray(r.ar)) r.ar.forEach((x) => typeof x === 'string' && set.add(x.trim()));
    Object.values(r).forEach(walkFusha);
  };
  walkFusha([A1, A2, B1, B2, C1, C2]);
  allowed = set;
  return set;
}

function wav(pcm: Uint8Array, rate: number): Uint8Array {
  const out = new Uint8Array(44 + pcm.length);
  const v = new DataView(out.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, pcm.length, true);
  out.set(pcm, 44);
  return out;
}

const fail = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function GET(req: Request): Promise<Response> {
  const text = (new URL(req.url).searchParams.get('t') ?? '').trim();
  if (!text || !allowedTexts().has(text)) return fail(400, 'teks tidak dikenal');
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail(503, 'GEMINI_API_KEY belum diatur');

  const models = [...new Set([process.env.GEMINI_TTS_MODEL, ...MODELS].filter((m): m is string => Boolean(m)))];
  const body = JSON.stringify({
    // "…" menandai isian kosong di frasa (mis. «فيه …؟»); dibacakan sebagai jeda singkat.
    contents: [{ parts: [{ text: `Read aloud in clear, slow Arabic pronunciation: ${text.replace(/\s*(…|\.{3})\s*/g, '، ')}` }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
    },
  });
  const errors: string[] = [];
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body,
    });
    if (!res.ok) {
      const msg = ((await res.json().catch(() => null)) as { error?: { message?: string } } | null)?.error?.message ?? '';
      errors.push(`${model} ${res.status}${msg ? `: ${msg.slice(0, 100)}` : ''}`);
      if ([404, 429, 500, 503].includes(res.status)) continue;
      break;
    }
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[];
    };
    const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
    if (!part?.data) {
      errors.push(`${model}: tanpa audio`);
      continue;
    }
    const rate = Number(part.mimeType?.match(/rate=(\d+)/)?.[1] ?? 24000);
    const audio = wav(Uint8Array.from(atob(part.data), (c) => c.charCodeAt(0)), rate);
    return new Response(audio.buffer as ArrayBuffer, {
      headers: {
        'content-type': 'audio/wav',
        'cache-control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  }
  return fail(502, `gemini — ${errors.join(' | ')}`);
}
