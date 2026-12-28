/**
 * Dasbor Admin → Roaming → Kabar WhatsApp otomatis (migrasi 0027).
 * Atur nyala/mati, nomor WA admin untuk kabar bukti masuk, dan lihat pesan terakhir.
 * Token Fonnte disimpan di env Vercel (FONNTE_TOKEN), tidak diatur dari sini.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { Card } from '../../components/ui';
import { WA_BUYER_KINDS, WA_KIND_LABEL, adminFetchWaOutbox, adminFetchWaSettings, adminSaveWaSettings, type WaOutboxItem, type WaSettings } from '../../lib/roaming';

const when = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }).format(new Date(iso));

const TONE: Record<WaOutboxItem['status'], string> = {
  menunggu: 'bg-[#FFF1D6] text-[#5C3D00]',
  mengirim: 'bg-[#FFF1D6] text-[#5C3D00]',
  terkirim: 'bg-mint text-pine',
  gagal: 'bg-[#FDE2E0] text-[#9B1C14]',
  kedaluwarsa: 'bg-line text-muted',
};

export default function RoamingWaAdmin() {
  const [s, setS] = useState<WaSettings | null>(null);
  const [phone, setPhone] = useState('');
  const [log, setLog] = useState<WaOutboxItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(() => {
    setErr(null);
    adminFetchWaSettings()
      .then((x) => {
        setS(x);
        setPhone(x.admin_phone ? `0${x.admin_phone.slice(2)}` : '');
      })
      .catch((e: Error) => setErr(e.message));
    adminFetchWaOutbox(20)
      .then(setLog)
      .catch(() => setLog([]));
  }, []);
  useEffect(load, [load]);

  const save = async (enabled: boolean, e?: FormEvent, kinds?: string[]) => {
    e?.preventDefault();
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const x = await adminSaveWaSettings(enabled, phone, kinds);
      setS(x);
      setPhone(x.admin_phone ? `0${x.admin_phone.slice(2)}` : '');
      setMsg('Tersimpan.');
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (err && !s)
    return (
      <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
        {err}
        {/admin_wa_settings|does not exist|schema cache/i.test(err) && ' — jalankan supabase/migrations/0027_kabar_wa_otomatis.sql di SQL Editor Supabase.'}
      </p>
    );
  if (!s) return <p className="m-0 p-3 text-center text-sm text-muted">Memuat…</p>;

  const failed = log?.filter((x) => x.status === 'gagal').length ?? 0;
  return (
    <div className="flex flex-col gap-2">
      <Card className="flex flex-col gap-3 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="m-0 text-[13px] font-extrabold">Kabar WA otomatis ke pembeli</p>
            <p className="m-0 text-[11px] text-muted">Pilih kabar yang dikirim di bawah. Bawaan: hanya saat paket aktif.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={s.enabled}
            disabled={busy}
            onClick={() => save(!s.enabled)}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border-0 transition-colors ${s.enabled ? 'bg-pine' : 'bg-line'}`}
          >
            <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${s.enabled ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
        {s.buyer_kinds && (
          <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
            <legend className="mb-1 p-0 text-[12px] font-bold">Kabar yang dikirim ke pembeli</legend>
            {WA_BUYER_KINDS.map((k) => {
              const on = s.buyer_kinds?.includes(k) ?? false;
              return (
                <label key={k} className="flex cursor-pointer items-center gap-2 text-[12px]">
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={busy}
                    onChange={() => {
                      const cur = s.buyer_kinds ?? [];
                      save(s.enabled, undefined, on ? cur.filter((x) => x !== k) : [...cur, k]);
                    }}
                    className="size-4 accent-[#1E4A35]"
                  />
                  {WA_KIND_LABEL[k]}
                </label>
              );
            })}
          </fieldset>
        )}
        <form onSubmit={(e) => save(s.enabled, e)} className="flex flex-col gap-1.5">
          <label htmlFor="wa-admin" className="text-[12px] font-bold">
            Nomor WA admin (kabar saat bukti bayar masuk)
          </label>
          <div className="flex gap-2">
            <input
              id="wa-admin"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxx (kosongkan bila tidak perlu)"
              className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-[13px]"
            />
            <button type="submit" disabled={busy} className="h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-xs font-bold text-white disabled:opacity-50">
              {busy ? <Loader2 aria-hidden size={14} className="animate-spin" /> : 'Simpan'}
            </button>
          </div>
          <p className="m-0 text-[11px] text-muted">Pakai nomor yang berbeda dari nomor yang terhubung ke Fonnte.</p>
        </form>
        {msg && <p className="m-0 text-[11px] font-semibold text-pine">{msg}</p>}
        {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      </Card>

      <div className="flex items-center justify-between px-1">
        <p className="m-0 text-[12px] font-extrabold">
          Pesan terakhir{failed > 0 && <span className="ml-1 text-[#9B1C14]">· {failed} gagal</span>}
        </p>
        <button type="button" onClick={load} aria-label="Muat ulang pesan" className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white">
          <RefreshCw aria-hidden size={14} />
        </button>
      </div>
      {log && log.length === 0 && (
        <Card className="p-3">
          <p className="m-0 text-[12px] text-muted">Belum ada pesan.</p>
        </Card>
      )}
      {log?.map((x) => (
        <Card key={x.id} className="flex flex-col gap-0.5 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-bold">{WA_KIND_LABEL[x.kind] ?? x.kind}</span>
            <span className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${TONE[x.status]}`}>{x.status}</span>
          </div>
          <p className="m-0 text-[11px] text-muted">
            {x.code ?? '—'} · 0{x.target.slice(2)} · {when(x.sent_at ?? x.created_at)}
          </p>
          {x.last_error && x.status !== 'terkirim' && <p className="m-0 text-[11px] text-[#9B1C14]">{x.last_error}</p>}
        </Card>
      ))}
      {log && log.length > 0 && log.every((x) => x.status === 'menunggu' || x.status === 'kedaluwarsa') && (
        <p className="m-0 rounded-xl bg-[#FFF1D6] px-3 py-2 text-[11px] text-[#5C3D00]">
          Pesan belum terkirim. Pastikan FONNTE_TOKEN dan SUPABASE_SECRET_KEY sudah diisi di Vercel, lalu deploy ulang.
        </p>
      )}
    </div>
  );
}
