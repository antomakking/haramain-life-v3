/**
 * POST /api/wa-outbox
 * Mengirim antrean kabar WhatsApp pesanan roaming (tabel wa_outbox, migrasi 0027) lewat Fonnte.
 * Pesan "paket aktif" melampirkan gambar struk (wa_outbox.file_url, migrasi 0029); bila Fonnte
 * menolak lampiran (paket Fonnte tanpa fitur lampiran), pesan dikirim ulang sebagai teks saja.
 *
 * Dipanggil oleh database (pg_net saat pesan dibuat, pg_cron tiap menit bila masih ada antrean).
 * Aman dipanggil siapa pun: endpoint ini hanya mengirim pesan yang sudah disusun database
 * ke nomor yang ada di pesanan, tidak menerima isi atau nomor dari luar.
 *
 * Env di Vercel:
 *   FONNTE_TOKEN         token perangkat dari dashboard Fonnte
 *   SUPABASE_SECRET_KEY  kunci rahasia Supabase (sb_secret_… atau service_role lama)
 *   SUPABASE_URL         opsional; bawaan: URL proyek Haramain Life
 * Tanpa FONNTE_TOKEN atau SUPABASE_SECRET_KEY, endpoint diam (tidak mengirim, tidak galat).
 */
export const config = { runtime: 'edge' };

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_SUPABASE_URL = 'https://taxbgzebftvrbxisjvpe.supabase.co';

type Item = { id: number; target: string; message: string; file_url?: string | null };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST' && req.method !== 'GET') return json({ ok: false, reason: 'method' }, 405);

  const token = process.env.FONNTE_TOKEN?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const base = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  if (!token || !key) return json({ ok: false, reason: 'belum diatur', sent: 0 });

  const headers: Record<string, string> = { apikey: key, 'content-type': 'application/json' };
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`; // kunci service_role lama (JWT)
  const rpc = (fn: string, body: unknown) => fetch(`${base}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(body) });

  const claim = await rpc('wa_outbox_claim', { p_limit: 10 });
  if (!claim.ok) return json({ ok: false, reason: `klaim gagal (HTTP ${claim.status})` }, 502);
  const items = (await claim.json()) as Item[];

  // Kirim satu pesan; `url` = lampiran gambar (struk roaming, migrasi 0029).
  const send = async (it: Item, url: string | null): Promise<{ ok: boolean; error: string | null }> => {
    try {
      const form = new FormData();
      form.set('target', it.target);
      form.set('message', it.message);
      form.set('countryCode', '62');
      if (url) form.set('url', url);
      const r = await fetch('https://api.fonnte.com/send', { method: 'POST', headers: { Authorization: token }, body: form });
      const data = (await r.json().catch(() => ({}))) as { status?: boolean; Status?: boolean; reason?: string; detail?: string };
      const ok = r.ok && (data.status ?? data.Status) === true;
      return { ok, error: ok ? null : data.reason || data.detail || `HTTP ${r.status}` };
    } catch (e) {
      return { ok: false, error: (e as Error).message || 'gagal menghubungi Fonnte' };
    }
  };

  let sent = 0;
  for (const it of items) {
    const file = it.file_url && /^https:\/\//.test(it.file_url) ? it.file_url : null;
    let res = await send(it, file);
    // Paket Fonnte tanpa lampiran (atau gambar gagal diambil): kirim teksnya saja.
    // Teks pesan sudah memuat rincian struk dan tautan gambarnya.
    if (!res.ok && file) res = await send(it, null);
    if (res.ok) sent++;
    await rpc('wa_outbox_done', { p_id: it.id, p_ok: res.ok, p_error: res.error }).catch(() => undefined);
  }
  return json({ ok: true, claimed: items.length, sent });
}
