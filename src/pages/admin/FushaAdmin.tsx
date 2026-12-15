/** Tab "Ujian Fusha" di dasbor admin: menilai ujian praktik Belajar Fusha (esai + wawancara lisan). */
import { useCallback, useEffect, useState } from 'react';
import { Copy, Mail, MessageCircle, User } from 'lucide-react';
import { adminFetchPraktik, adminNilaiPraktik, countWords, PRAKTIK_MIN, PRAKTIK_TUGAS, type AdminPraktik, type PraktikStatus } from '../../lib/fushaPraktik';
import { whatsappUrl } from '../../lib/phone';
import { Card, Chips } from '../../components/ui';

const STATUS_LABEL: Record<PraktikStatus, string> = { menunggu: 'Menunggu', lulus: 'Lulus', belum_lulus: 'Belum lulus' };
const STATUS_STYLE: Record<PraktikStatus, string> = {
  menunggu: 'bg-gold text-ink',
  lulus: 'bg-pine text-white',
  belum_lulus: 'bg-[#FDE2E0] text-[#9B1C14]',
};
const fmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' });

function clampScore(v: string): number | null {
  if (v.trim() === '') return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}

function PraktikCard({ r, onChanged }: { r: AdminPraktik; onChanged: (r: AdminPraktik) => void }) {
  const [kalam, setKalam] = useState(r.kalam?.toString() ?? '');
  const [esai, setEsai] = useState(r.nilai_esai?.toString() ?? '');
  const [note, setNote] = useState(r.catatan ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const task = PRAKTIK_TUGAS[r.level];
  const words = countWords(r.esai);
  const k = clampScore(kalam);
  const e = clampScore(esai);
  const willPass = k != null && e != null && k >= PRAKTIK_MIN && e >= PRAKTIK_MIN;

  const save = async () => {
    if (k == null || e == null) {
      setErr('Isi nilai kalam dan esai, masing-masing 0–100.');
      return;
    }
    if (!window.confirm(`Simpan nilai kalam ${k} dan esai ${e}? Hasilnya: ${willPass ? 'LULUS, jenjang berikutnya terbuka untuk peserta' : 'BELUM LULUS'}.`)) return;
    setBusy(true);
    setErr('');
    try {
      const row = await adminNilaiPraktik(r.id, k, e, note.trim());
      onChanged({ ...r, ...row });
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className={`flex flex-col gap-2.5 p-4 ${r.status === 'menunggu' ? 'border-gold' : ''}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
        <span className="rounded-lg border border-line px-2 py-0.5 text-[11px] font-extrabold">{r.level.toUpperCase()}</span>
        {r.skor_tulis != null && <span className="text-[11px] font-bold text-muted">Ujian tertulis {r.skor_tulis}</span>}
        <span className="ml-auto text-[11px] text-muted">{fmt.format(new Date(r.updated_at))}</span>
      </div>

      <div className="flex flex-col gap-1 rounded-xl bg-sand px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5">
          <User aria-hidden size={13} className="shrink-0 text-pine" />
          <span className="font-bold">{r.nama || 'Tanpa nama'}</span>
        </span>
        {r.email && (
          <span className="flex items-center gap-1.5">
            <Mail aria-hidden size={13} className="shrink-0 text-pine" />
            <span className="min-w-0 flex-1 truncate">{r.email}</span>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <MessageCircle aria-hidden size={13} className="shrink-0 text-pine" />
          <a href={whatsappUrl(r.kontak)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate font-bold text-pine">
            {r.kontak} (WhatsApp)
          </a>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(r.kontak)}
            aria-label="Salin nomor"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-white text-muted"
          >
            <Copy aria-hidden size={13} />
          </button>
        </span>
      </div>

      {task && (
        <p className="m-0 text-xs leading-snug text-muted">
          Tugas esai: {task.esai} ({task.min}–{task.max} kata) · Wawancara ±{task.menit} menit
        </p>
      )}
      <details className="rounded-xl border border-line px-3 py-2" open={r.status === 'menunggu'}>
        <summary className="cursor-pointer text-xs font-bold text-muted">
          Esai peserta · {words} kata{task && (words < task.min || words > task.max) ? ' (di luar rentang)' : ''}
        </summary>
        <p dir="rtl" lang="ar" className="m-0 mt-2 font-arabic text-[17px] leading-loose whitespace-pre-wrap">
          {r.esai}
        </p>
      </details>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-muted">Nilai kalam (wawancara)</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            value={kalam}
            onChange={(ev) => setKalam(ev.target.value)}
            className="h-10 rounded-xl border border-line px-3 text-sm outline-none focus:border-pine"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-muted">Nilai esai</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            value={esai}
            onChange={(ev) => setEsai(ev.target.value)}
            className="h-10 rounded-xl border border-line px-3 text-sm outline-none focus:border-pine"
          />
        </label>
      </div>
      <textarea
        value={note}
        onChange={(ev) => setNote(ev.target.value)}
        maxLength={1000}
        rows={2}
        placeholder="Catatan untuk peserta (terlihat oleh peserta)"
        aria-label="Catatan penguji"
        className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-pine"
      />
      <div className="flex items-center gap-2">
        <span className={`flex-1 text-xs font-bold ${k == null || e == null ? 'text-muted' : willPass ? 'text-pine' : 'text-[#9B1C14]'}`}>
          {k == null || e == null ? `Lulus bila kalam dan esai masing-masing ≥ ${PRAKTIK_MIN}.` : willPass ? 'Hasil: lulus' : 'Hasil: belum lulus'}
        </span>
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-xs font-bold text-white disabled:opacity-40"
        >
          {busy ? 'Menyimpan…' : 'Simpan nilai'}
        </button>
      </div>
      {r.dinilai_at && <p className="m-0 text-[11px] text-muted">Dinilai {fmt.format(new Date(r.dinilai_at))}</p>}
      {err && <p className="m-0 text-xs font-semibold text-[#9B1C14]">{err}</p>}
    </Card>
  );
}

export default function FushaAdmin() {
  const [filter, setFilter] = useState<PraktikStatus | 'semua'>('menunggu');
  const [rows, setRows] = useState<AdminPraktik[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      setRows(await adminFetchPraktik(filter));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Chips<PraktikStatus | 'semua'>
        label="Saring status"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'menunggu', label: 'Menunggu' },
          { value: 'belum_lulus', label: 'Belum lulus' },
          { value: 'lulus', label: 'Lulus' },
          { value: 'semua', label: 'Semua' },
        ]}
      />
      <p className="m-0 px-1 text-xs leading-snug text-muted">
        Ujian praktik Belajar Fusha: peserta yang lulus ujian tertulis mengirim esai. Hubungi peserta lewat WhatsApp untuk wawancara lisan, lalu isi nilai kalam dan esai. Lulus bila keduanya ≥ {PRAKTIK_MIN}; jenjang berikutnya langsung terbuka untuk peserta.
      </p>
      {busy && <div className="h-32 animate-pulse rounded-[20px] bg-line" role="status" aria-label="Memuat" />}
      {error && (
        <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
          {error}
        </p>
      )}
      {!busy &&
        rows.map((r) => (
          <PraktikCard
            key={r.id}
            r={r}
            onChanged={(n) => setRows((cur) => (filter !== 'semua' && n.status !== filter ? cur.filter((x) => x.id !== n.id) : cur.map((x) => (x.id === n.id ? n : x))))}
          />
        ))}
      {!busy && !error && rows.length === 0 && (
        <p className="m-0 px-1 text-sm text-muted">Belum ada pengajuan{filter !== 'semua' ? ` berstatus “${STATUS_LABEL[filter]}”` : ''}.</p>
      )}
    </>
  );
}
