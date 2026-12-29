/**
 * GET /api/bukti-drive?since={ISO}
 * Daftar bukti transfer (Roaming & Store) yang masuk sejak `since`, beserta tautan unduh
 * sementara (5 menit). Dipanggil tiap menit oleh skrip Google (docs/bukti-drive.gs) yang
 * menyalin berkasnya ke Google Drive admin. Lihat docs/BUKTI-DRIVE.md.
 *
 * Hanya membaca: berkas asli tetap di Supabase, jadi tombol bukti di Dasbor Admin dan di
 * halaman pesanan pembeli tetap berfungsi.
 *
 * Env di Vercel:
 *   BUKTI_DRIVE_TOKEN    kata sandi bersama dengan skrip Google (min. 32 huruf)
 *   SUPABASE_SECRET_KEY  sama dengan /api/wa-outbox
 *   SUPABASE_URL         opsional; bawaan: URL proyek Haramain Life
 */
declare const process: { env: Record<string, string | undefined> };

const DEFAULT_SUPABASE_URL = 'https://taxbgzebftvrbxisjvpe.supabase.co';
const LIMIT = 50;
const SIGN_SECONDS = 300;

type Bucket = 'roaming-bukti' | 'store-bukti';
interface Row {
  code: string;
  customer_name: string;
  proof_path: string;
  at: string;
}
interface Item extends Row {
  bucket: Bucket;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });

/** Bandingkan sidik SHA-256, bukan teksnya, agar lama perbandingan tidak membocorkan isi token. */
const sameToken = async (a: string, b: string) => {
  const h = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
};

export async function GET(req: Request): Promise<Response> {
  const token = process.env.BUKTI_DRIVE_TOKEN?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const base = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  if (!token || token.length < 32) return json({ ok: false, reason: 'BUKTI_DRIVE_TOKEN belum diatur di Vercel' }, 503);

  const given = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ?? '';
  if (!(await sameToken(given, token))) return json({ ok: false, reason: 'token salah' }, 401);
  if (!key) return json({ ok: false, reason: 'SUPABASE_SECRET_KEY belum diatur di Vercel' }, 503);

  const since = new Date(new URL(req.url).searchParams.get('since') ?? '');
  if (Number.isNaN(since.getTime())) return json({ ok: false, reason: 'since tidak valid' }, 400);

  const headers: Record<string, string> = { apikey: key, 'content-type': 'application/json' };
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`; // kunci service_role lama (JWT)

  /** Pesanan berbukti yang kolom waktunya >= since, dari yang terlama. */
  const load = async (table: string, timeCol: string, bucket: Bucket): Promise<Item[]> => {
    const q = new URLSearchParams({
      select: `code,customer_name,proof_path,at:${timeCol}`,
      proof_path: 'not.is.null',
      [timeCol]: `gte.${since.toISOString()}`,
      order: `${timeCol}.asc`,
      limit: String(LIMIT),
    });
    const r = await fetch(`${base}/rest/v1/${table}?${q}`, { headers });
    if (!r.ok) throw new Error(`${table} HTTP ${r.status}`);
    return ((await r.json()) as Row[]).map((x) => ({ ...x, bucket }));
  };

  try {
    const rows = (
      await Promise.all([
        load('roaming_orders', 'paid_at', 'roaming-bukti'),
        load('roaming_orders', 'proof_by_admin_at', 'roaming-bukti'), // bukti yang dipasang/diganti admin
        load('store_orders', 'paid_at', 'store-bukti'),
      ])
    )
      .flat()
      .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
      .slice(0, LIMIT);

    const items = await Promise.all(
      rows.map(async (x) => {
        const path = x.proof_path.split('/').map(encodeURIComponent).join('/');
        const r = await fetch(`${base}/storage/v1/object/sign/${x.bucket}/${path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ expiresIn: SIGN_SECONDS }),
        });
        // Berkas yang sudah dihapus tidak boleh menghentikan antrean; galat lain dicoba lagi nanti.
        // Storage membalas HTTP 400 dengan statusCode "404" di isinya bila berkas tidak ada.
        const gone = !r.ok && (r.status === 404 || /"404"|not.?found/i.test(await r.text()));
        if (!r.ok && !gone) throw new Error(`storage HTTP ${r.status}`);
        const signed = r.ok ? ((await r.json()) as { signedURL?: string }).signedURL : undefined;
        return {
          jenis: x.bucket === 'store-bukti' ? 'Store' : 'Roaming',
          kode: x.code,
          nama: x.customer_name,
          berkas: x.proof_path.split('/').pop(),
          waktu: x.at,
          url: signed ? `${base}/storage/v1${signed}` : null,
        };
      }),
    );
    return json({ ok: true, items });
  } catch (e) {
    return json({ ok: false, reason: (e as Error).message }, 502);
  }
}
