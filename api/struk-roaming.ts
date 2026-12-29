/**
 * GET /api/struk/{token}.png  (rewrite ke /api/struk-roaming?t={token}, lihat vercel.json;
 *     /struk/{token}.png tetap dilayani untuk tautan lama dari SQL 0029)
 * Gambar struk pembelian paket roaming (PNG 1080 px), hanya untuk pesanan berstatus aktif.
 * Dilampirkan ke kabar WA "paket aktif" lewat Fonnte (migrasi 0029) dan bisa dibuka dari
 * halaman pesanan / Dasbor Admin.
 *
 * Token acak 32 huruf heksa per pesanan (roaming_orders.receipt_token), tidak bisa ditebak.
 * Nomor HP disamarkan di gambar; tidak ada data agen, komisi, atau bukti bayar.
 *
 * Env di Vercel (sama dengan /api/wa-outbox):
 *   SUPABASE_SECRET_KEY  kunci rahasia Supabase (sb_secret_… atau service_role lama)
 *   SUPABASE_URL         opsional; bawaan: URL proyek Haramain Life
 */
import { ImageResponse } from '@vercel/og';
import { STRUK_HEIGHT, STRUK_WIDTH, strukElement, strukFonts, type StrukData } from './_struk.js';

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_SUPABASE_URL = 'https://taxbgzebftvrbxisjvpe.supabase.co';

const notFound = (msg = 'Struk tidak ditemukan.') =>
  new Response(msg, { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

export async function GET(req: Request): Promise<Response> {
  const token = new URL(req.url).searchParams.get('t')?.trim().toLowerCase() ?? '';
  if (!/^[0-9a-f]{32}$/.test(token)) return notFound();

  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const base = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  if (!key) return new Response('Struk belum bisa dibuat.', { status: 503, headers: { 'cache-control': 'no-store' } });

  const headers: Record<string, string> = { apikey: key, 'content-type': 'application/json' };
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`; // kunci service_role lama (JWT)
  const r = await fetch(`${base}/rest/v1/rpc/roaming_receipt`, { method: 'POST', headers, body: JSON.stringify({ p_token: token }) });
  if (!r.ok) return new Response('Struk belum bisa dibuat.', { status: 502, headers: { 'cache-control': 'no-store' } });
  const rows = (await r.json()) as StrukData[];
  if (!rows?.length) return notFound();

  const img = new ImageResponse(strukElement(rows[0]) as unknown as ConstructorParameters<typeof ImageResponse>[0], {
    width: STRUK_WIDTH,
    height: STRUK_HEIGHT,
    fonts: strukFonts(),
  });
  const png = await img.arrayBuffer();
  return new Response(png, {
    headers: {
      'content-type': 'image/png',
      'content-disposition': `inline; filename="struk-${rows[0].code}.png"`,
      // Hanya peramban/HP pembeli yang menyimpan; CDN tidak (data pesanan pribadi).
      'cache-control': 'private, max-age=86400',
      'x-robots-tag': 'noindex',
    },
  });
}
