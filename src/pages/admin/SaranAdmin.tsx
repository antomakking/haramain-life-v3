/** Tab "Saran" di dasbor admin: saran pengembangan dari pengguna. */
import { useCallback, useEffect, useState } from 'react';
import { Copy, MessageSquareText, Smartphone, Star, Trash2, User } from 'lucide-react';
import { deleteSaran, fetchSaran, updateSaran, SARAN_STATUSES, type Saran, type SaranCategory, type SaranStatus } from '../../lib/saran';
import { Card, Chips } from '../../components/ui';

const CAT_LABEL: Record<SaranCategory, string> = { fitur: 'Fitur baru', perbaikan: 'Kendala', tampilan: 'Tampilan', konten: 'Konten', lainnya: 'Lainnya' };
const STATUS_LABEL: Record<SaranStatus, string> = { baru: 'Baru', dibaca: 'Dibaca', diproses: 'Diproses', selesai: 'Selesai' };
const STATUS_STYLE: Record<SaranStatus, string> = {
  baru: 'bg-gold text-ink',
  dibaca: 'bg-sand text-ink',
  diproses: 'bg-mint text-pine',
  selesai: 'bg-pine text-white',
};

const fmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' });

function SaranCard({ s, onChanged, onDeleted }: { s: Saran; onChanged: (s: Saran) => void; onDeleted: (id: string) => void }) {
  const [note, setNote] = useState(s.admin_note ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const save = async (fields: Partial<Pick<Saran, 'status' | 'admin_note'>>) => {
    setBusy(true);
    setErr('');
    try {
      await updateSaran(s.id, fields);
      onChanged({ ...s, ...fields });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Hapus saran ini secara permanen? Tindakan ini tidak bisa dibatalkan.')) return;
    setBusy(true);
    try {
      await deleteSaran(s.id);
      onDeleted(s.id);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <Card className={`flex flex-col gap-2.5 p-4 ${s.status === 'baru' ? 'border-gold' : ''}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${STATUS_STYLE[s.status]}`}>{STATUS_LABEL[s.status]}</span>
        <span className="rounded-lg border border-line px-2 py-0.5 text-[11px] font-bold">{CAT_LABEL[s.category]}</span>
        {s.rating && (
          <span className="flex items-center gap-0.5 text-[11px] font-bold text-gold-deep" aria-label={`${s.rating} bintang`}>
            <Star aria-hidden size={13} className="fill-gold text-gold-nav" /> {s.rating}/5
          </span>
        )}
        <span className="ml-auto text-[11px] text-muted">{fmt.format(new Date(s.created_at))}</span>
      </div>
      <p className="m-0 text-sm leading-relaxed whitespace-pre-wrap">{s.message}</p>
      <div className="flex flex-col gap-1 rounded-xl bg-sand px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5">
          <User aria-hidden size={13} className="shrink-0 text-pine" />
          <span className="font-bold">{s.name || 'Tanpa nama'}</span>
          <span className="text-muted">· {s.user_id ? 'pengguna terdaftar' : 'tamu'}</span>
        </span>
        {s.contact && (
          <span className="flex items-center gap-1.5">
            <MessageSquareText aria-hidden size={13} className="shrink-0 text-pine" />
            <span className="min-w-0 flex-1 truncate">{s.contact}</span>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(s.contact ?? '')}
              aria-label="Salin kontak"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-white text-muted"
            >
              <Copy aria-hidden size={13} />
            </button>
          </span>
        )}
        {(s.device || s.app_version) && (
          <span className="flex items-center gap-1.5 text-muted">
            <Smartphone aria-hidden size={13} className="shrink-0" />
            {[s.device, s.app_version && `v${s.app_version}`].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>
      <div role="radiogroup" aria-label="Status saran" className="grid grid-cols-4 gap-1 rounded-xl bg-sand p-1">
        {SARAN_STATUSES.map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={s.status === v}
            disabled={busy}
            onClick={() => v !== s.status && save({ status: v })}
            className={`min-h-9 cursor-pointer rounded-lg border-0 text-xs font-bold ${s.status === v ? 'bg-ink text-white' : 'bg-transparent text-ink'}`}
          >
            {STATUS_LABEL[v]}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          placeholder="Catatan admin (internal)"
          aria-label="Catatan admin"
          className="h-10 min-w-0 flex-1 rounded-xl border border-line px-3 text-sm outline-none focus:border-pine"
        />
        <button
          type="button"
          disabled={busy || note === (s.admin_note ?? '')}
          onClick={() => save({ admin_note: note.trim() || null })}
          className="h-10 cursor-pointer rounded-xl border-0 bg-ink px-3 text-xs font-bold text-white disabled:opacity-40"
        >
          Simpan
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          aria-label="Hapus saran"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-[#9B1C14] disabled:opacity-40"
        >
          <Trash2 aria-hidden size={16} />
        </button>
      </div>
      {err && <p className="m-0 text-xs font-semibold text-[#9B1C14]">{err}</p>}
    </Card>
  );
}

export default function SaranAdmin() {
  const [filter, setFilter] = useState<SaranStatus | 'semua'>('baru');
  const [rows, setRows] = useState<Saran[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      setRows(await fetchSaran(filter));
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg.includes('saran') && msg.includes('does not exist') ? 'Tabel saran belum dibuat. Jalankan supabase/migrations/0007_saran_pengembangan.sql di SQL Editor.' : msg);
    } finally {
      setBusy(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const rated = rows.filter((r) => r.rating);
  const avg = rated.length ? rated.reduce((a, r) => a + (r.rating ?? 0), 0) / rated.length : 0;

  return (
    <>
      <Chips<SaranStatus | 'semua'>
        label="Saring status"
        value={filter}
        onChange={setFilter}
        options={[...SARAN_STATUSES.map((v) => ({ value: v, label: STATUS_LABEL[v] })), { value: 'semua' as const, label: 'Semua' }]}
      />
      {!busy && !error && (
        <p className="m-0 px-1 text-xs font-bold text-muted">
          {rows.length} saran{rated.length > 0 && ` · rata-rata penilaian ${avg.toFixed(1)}/5 dari ${rated.length}`}
        </p>
      )}
      {busy && <div className="h-32 animate-pulse rounded-[20px] bg-line" role="status" aria-label="Memuat" />}
      {error && (
        <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
          {error}
        </p>
      )}
      {!busy &&
        rows.map((s) => (
          <SaranCard
            key={s.id}
            s={s}
            onChanged={(n) => setRows((cur) => (filter !== 'semua' && n.status !== filter ? cur.filter((x) => x.id !== n.id) : cur.map((x) => (x.id === n.id ? n : x))))}
            onDeleted={(id) => setRows((cur) => cur.filter((x) => x.id !== id))}
          />
        ))}
      {!busy && !error && rows.length === 0 && <p className="m-0 px-1 text-sm text-muted">Belum ada saran {filter !== 'semua' ? `berstatus “${STATUS_LABEL[filter]}”` : ''}.</p>}
    </>
  );
}
