/**
 * Dasbor Admin → Roaming: cari & saring pesanan, verifikasi bukti transfer, unggah/ganti bukti bayar pembeli,
 * tandai paket aktif, batalkan, hapus pesanan uji coba (dengan mengetik ulang kode pesanan),
 * tambah paket dan atur kuota, masa aktif, harga & ketersediaan paket, serta agen & komisi.
 */
import { ahad } from '../../lib/hari';
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, FileText, Loader2, MessageCircle, Plus, RefreshCw, Search, SlidersHorizontal, Trash2, Upload } from 'lucide-react';
import { Card, Chips } from '../../components/ui';
import RoamingAgentAdmin from './RoamingAgentAdmin';
import RoamingWaAdmin from './RoamingWaAdmin';
import {
  STATUS_LABEL,
  adminFetchApplications,
  adminFetchOrders,
  adminReplaceProof,
  adminSetStatus,
  adminCreatePackage,
  adminDeleteOrder,
  adminUpdatePackage,
  fetchPackages,
  isoDate,
  payMethodName,
  proofFromAdmin,
  proofUrl,
  receiptUrl,
  rupiah,
  waLink,
  OPERATORS,
  type Operator,
  type OrderStatus,
  type RoamingOrder,
  type RoamingPackage,
} from '../../lib/roaming';

type Filter = OrderStatus | 'semua' | 'perlu_tindakan';

const when = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }).format(new Date(iso))
    : '—';
const day = (d: string) => ahad(new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${d}T00:00:00`)));

/** Pesan WhatsApp ke pembeli, menyesuaikan status pesanan. */
function buyerMessage(o: RoamingOrder): { text: string; label: string; strong: boolean } {
  const local = `0${o.phone.slice(2)}`;
  const link = `${window.location.origin}/roaming/pesanan/${o.id}`;
  const head = `Assalamu'alaikum ${o.customer_name},`;
  if (o.status === 'aktif')
    return {
      text: `${head} paket roaming ${o.operator} ${o.quota} untuk nomor ${local} sudah aktif (pesanan ${o.code}).${o.receipt_token ? ` Struk pembelian: ${window.location.origin}/api/struk/${o.receipt_token}.png.` : ''} Panduan aktivasi setibanya di Arab Saudi ada di ${link}`,
      label: 'Kabari pembeli: paket aktif',
      strong: true,
    };
  if (o.status === 'diproses')
    return {
      text: `${head} pembayaran pesanan roaming ${o.code} (${o.operator} ${o.quota}) sudah kami terima. Paket disiapkan untuk tanggal ${day(o.active_date)}. Status bisa dipantau di ${link}`,
      label: 'Kabari pembeli: bayar diterima',
      strong: true,
    };
  return {
    text: `${head} terkait pesanan roaming ${o.code} (${o.operator} ${o.quota}) di Haramain Life:`,
    label: 'WA pengguna',
    strong: false,
  };
}

function OrderCard({ o, onChange, onDeleted }: { o: RoamingOrder; onChange: (o: RoamingOrder) => void; onDeleted: (id: string) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [delOpen, setDelOpen] = useState(false);
  const [delCode, setDelCode] = useState('');
  const delMatch = delCode.trim().toUpperCase() === o.code.toUpperCase();
  const commissionPaid = !!o.commission_paid_at;
  const local = `0${o.phone.slice(2)}`;
  const wa = buyerMessage(o);

  const act = async (status: OrderStatus, ask?: string, needNote = false) => {
    let note: string | undefined;
    if (needNote) {
      const n = window.prompt(ask ?? 'Catatan untuk pengguna:');
      if (n === null) return;
      note = n;
    } else if (ask && !window.confirm(ask)) return;
    setBusy(status);
    setErr(null);
    try {
      onChange(await adminSetStatus(o.id, status, note));
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const fileRef = useRef<HTMLInputElement>(null);
  const onProof = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const ask = o.proof_path
      ? `Ganti bukti bayar pesanan ${o.code} dengan berkas "${f.name}"? Bukti lama tetap tersimpan.`
      : `Pasang "${f.name}" sebagai bukti bayar pesanan ${o.code}?${o.status === 'menunggu_bayar' ? ' Status akan menjadi Menunggu verifikasi.' : ''}`;
    if (!window.confirm(ask)) return;
    setBusy('proof');
    setErr(null);
    try {
      onChange(await adminReplaceProof(o, f));
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const btn = 'flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold disabled:opacity-50';
  return (
    <Card className="flex flex-col gap-2 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 text-[13px] font-extrabold">
            {o.operator} {o.quota} · {o.days} hari
          </p>
          <p className="m-0 font-mono text-[11px] text-muted">{o.code}</p>
        </div>
        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${STATUS_LABEL[o.status].tone}`}>{STATUS_LABEL[o.status].id}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]">
        <span className="text-muted">Nama</span>
        <span className="text-right font-bold">{o.customer_name}</span>
        <span className="text-muted">Nomor HP</span>
        <span className="text-right font-mono font-bold">{local}</span>
        <span className="text-muted">Tanggal aktif</span>
        <span className="text-right font-bold">{day(o.active_date)}</span>
        <span className="text-muted">Bayar</span>
        <span className="text-right font-bold text-[#8A5A00]">
          {rupiah(o.amount)} · {o.bank === 'qris' ? 'QRIS' : o.bank.toUpperCase()}
        </span>
        {o.agent_code && (
          <>
            <span className="text-muted">Agen</span>
            <span className="text-right font-mono font-bold">
              {o.agent_code} · komisi {rupiah(o.commission ?? 0)}
            </span>
          </>
        )}
        <span className="text-muted">Dipesan</span>
        <span className="text-right">{when(o.created_at)}</span>
        {o.paid_at && (
          <>
            <span className="text-muted">Bukti dikirim</span>
            <span className="text-right">{when(o.paid_at)}</span>
          </>
        )}
        {o.proof_path && proofFromAdmin(o) && (
          <>
            <span className="text-muted">Bukti diunggah admin</span>
            <span className="text-right">{when(o.proof_by_admin_at ?? null)}</span>
          </>
        )}
      </div>
      {o.admin_note && <p className="m-0 rounded-lg bg-sand px-2.5 py-1.5 text-[11px]">Catatan: {o.admin_note}</p>}
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      <div className="flex flex-wrap gap-1.5">
        {o.proof_path && (
          <button
            type="button"
            onClick={async () => {
              try {
                window.open(await proofUrl(o.proof_path as string), '_blank', 'noopener');
              } catch (x) {
                setErr((x as Error).message);
              }
            }}
            className={`${btn} border border-line bg-white`}
          >
            <FileText aria-hidden size={14} /> Bukti bayar
          </button>
        )}
        {o.status !== 'dibatalkan' && (
          <>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" hidden onChange={onProof} />
            <button
              type="button"
              disabled={!!busy}
              onClick={() => fileRef.current?.click()}
              className={`${btn} border border-line bg-white`}
            >
              {busy === 'proof' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Upload aria-hidden size={14} />}
              {o.proof_path ? 'Ganti bukti' : 'Unggah bukti'}
            </button>
          </>
        )}
        {receiptUrl(o) && (
          <a href={receiptUrl(o)!} target="_blank" rel="noopener noreferrer" className={`${btn} border border-line bg-white text-ink no-underline`}>
            <FileText aria-hidden size={14} /> Struk
          </a>
        )}
        <a
          href={waLink(wa.text, o.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} ${wa.strong ? 'border-0 bg-gold' : 'border border-line bg-white'} text-ink no-underline`}
        >
          <MessageCircle aria-hidden size={14} /> {wa.label}
        </a>
        {(o.status === 'menunggu_verifikasi' || o.status === 'menunggu_bayar') && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('diproses', `Dana ${rupiah(o.amount)} sudah masuk ke ${payMethodName(o.bank)}?`)}
            className={`${btn} border-0 bg-pine text-white`}
          >
            {busy === 'diproses' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Check aria-hidden size={14} />} Verifikasi bayar
          </button>
        )}
        {o.status === 'menunggu_verifikasi' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('menunggu_bayar', 'Alasan bukti ditolak (terlihat oleh pengguna):', true)}
            className={`${btn} border border-[#F2B8B5] bg-white text-[#9B1C14]`}
          >
            Tolak bukti
          </button>
        )}
        {(o.status === 'diproses' || o.status === 'menunggu_verifikasi') && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('aktif', `Paket sudah disuntik ke ${local}? Status akan menjadi AKTIF.`)}
            className={`${btn} border-0 bg-gold text-ink`}
          >
            {busy === 'aktif' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Check aria-hidden size={14} />} Tandai aktif
          </button>
        )}
        {o.status !== 'aktif' && o.status !== 'dibatalkan' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('dibatalkan', 'Alasan pembatalan (terlihat oleh pengguna):', true)}
            className={`${btn} border-0 bg-transparent text-[#9B1C14]`}
          >
            Batalkan
          </button>
        )}
        {!delOpen && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => {
              setDelOpen(true);
              setDelCode('');
              setErr(null);
            }}
            className={`${btn} border-0 bg-transparent text-[#9B1C14]`}
          >
            <Trash2 aria-hidden size={14} /> Hapus
          </button>
        )}
      </div>
      {delOpen && (
        <div className="flex flex-col gap-2 rounded-xl border border-[#F2B8B5] bg-[#FDF3F2] p-3 text-[12px]">
          <p className="m-0 font-extrabold text-[#9B1C14]">Hapus pesanan ini secara permanen?</p>
          {commissionPaid ? (
            <p className="m-0">
              Komisi pesanan ini sudah dibayar ke agen, jadi tidak bisa dihapus agar histori pencairan tetap cocok. Gunakan Batalkan bila perlu.
            </p>
          ) : (
            <>
              <p className="m-0">
                Pesanan, bukti bayar, dan riwayat kabar WhatsApp-nya akan terhapus dan tidak bisa dikembalikan. Pembeli tidak lagi melihat pesanan ini.
                {o.status === 'aktif' || o.status === 'diproses' ? ' Pesanan ini sudah dibayar; pastikan memang data uji coba.' : ''}
              </p>
              <label className="flex flex-col gap-1">
                <span>
                  Ketik kode pesanan <b className="font-mono">{o.code}</b> untuk memastikan:
                </span>
                <input
                  value={delCode}
                  onChange={(e) => setDelCode(e.target.value)}
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={o.code}
                  aria-label={`Ketik ${o.code} untuk menghapus`}
                  className="h-9 rounded-lg border border-line bg-white px-2 font-mono text-[12px]"
                />
              </label>
            </>
          )}
          <div className="flex flex-wrap gap-1.5">
            {!commissionPaid && (
              <button
                type="button"
                disabled={!delMatch || !!busy}
                onClick={async () => {
                  setBusy('hapus');
                  setErr(null);
                  try {
                    await adminDeleteOrder(o, delCode);
                    onDeleted(o.id);
                  } catch (x) {
                    setErr((x as Error).message);
                    setBusy(null);
                  }
                }}
                className={`${btn} border-0 bg-[#9B1C14] text-white`}
              >
                {busy === 'hapus' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Trash2 aria-hidden size={14} />} Hapus permanen
              </button>
            )}
            <button
              type="button"
              disabled={busy === 'hapus'}
              onClick={() => {
                setDelOpen(false);
                setDelCode('');
              }}
              className={`${btn} border border-line bg-white`}
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}

const inputCls = 'h-9 rounded-lg border border-line bg-white px-2 text-[12px]';

/** Satu baris paket: kuota, masa aktif, harga, "Terbaik", "Jual". Disimpan saat kolom ditinggalkan. */
function PackageRow({ p, onSave }: { p: RoamingPackage; onSave: (p: RoamingPackage, patch: Partial<RoamingPackage>) => void }) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-line-soft px-3 py-2.5 text-[12px] last:border-b-0">
      <p className={`m-0 font-bold ${p.active ? '' : 'text-muted line-through'}`}>
        {p.operator} {p.quota} · {p.days} hari
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          defaultValue={p.quota}
          maxLength={20}
          aria-label={`Kuota ${p.operator} ${p.quota}`}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v && v !== p.quota) onSave(p, { quota: v });
            else e.target.value = p.quota;
          }}
          className={`${inputCls} w-20`}
        />
        <label className="flex items-center gap-1">
          <input
            type="number"
            defaultValue={p.days}
            min={1}
            max={365}
            aria-label={`Masa aktif ${p.operator} ${p.quota} (hari)`}
            onBlur={(e) => {
              const v = Math.round(Number(e.target.value));
              if (v >= 1 && v <= 365 && v !== p.days) onSave(p, { days: v });
              else e.target.value = String(p.days);
            }}
            className={`${inputCls} w-14 text-right tabular-nums`}
          />
          hari
        </label>
        <input
          type="number"
          defaultValue={p.price}
          step={1000}
          min={1000}
          aria-label={`Harga ${p.operator} ${p.quota}`}
          onBlur={(e) => {
            const v = Math.round(Number(e.target.value));
            if (v >= 1000 && v !== p.price) onSave(p, { price: v });
            else e.target.value = String(p.price);
          }}
          className={`${inputCls} w-24 text-right tabular-nums`}
        />
        <label className="flex items-center gap-1 text-[11px]">
          <input type="checkbox" checked={p.best_value} onChange={(e) => onSave(p, { best_value: e.target.checked })} /> Terbaik
        </label>
        <label className="flex items-center gap-1 text-[11px]">
          <input type="checkbox" checked={p.active} onChange={(e) => onSave(p, { active: e.target.checked })} /> Jual
        </label>
      </div>
    </div>
  );
}

/** Formulir paket baru. */
function NewPackageForm({ list, onAdded }: { list: RoamingPackage[]; onAdded: (p: RoamingPackage) => void }) {
  const [operator, setOperator] = useState<Operator>('Telkomsel');
  const [quota, setQuota] = useState('');
  const [days, setDays] = useState('');
  const [price, setPrice] = useState('');
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const d = Math.round(Number(days));
    const pr = Math.round(Number(price));
    if (quota.trim().length < 2) return setErr('Isi kuota, mis. 10 GB.');
    if (!(d >= 1 && d <= 365)) return setErr('Masa aktif 1–365 hari.');
    if (!(pr >= 1000)) return setErr('Harga minimal Rp 1.000.');
    setBusy(true);
    setErr(null);
    try {
      const p = await adminCreatePackage({ operator, quota, days: d, price: pr, best_value: false, active }, list);
      onAdded(p);
      setQuota('');
      setDays('');
      setPrice('');
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 border-b border-line bg-cream/40 px-3 py-3 text-[12px]">
      <p className="m-0 text-[13px] font-extrabold">Tambah paket baru</p>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Operator" value={operator} onChange={(e) => setOperator(e.target.value as Operator)} className={inputCls}>
          {OPERATORS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <input aria-label="Kuota" placeholder="Kuota, mis. 10 GB" value={quota} maxLength={20} onChange={(e) => setQuota(e.target.value)} className={`${inputCls} w-32`} />
        <label className="flex items-center gap-1">
          <input aria-label="Masa aktif (hari)" type="number" min={1} max={365} placeholder="12" value={days} onChange={(e) => setDays(e.target.value)} className={`${inputCls} w-14 text-right`} />
          hari
        </label>
        <input aria-label="Harga (Rp)" type="number" min={1000} step={1000} placeholder="Harga (Rp)" value={price} onChange={(e) => setPrice(e.target.value)} className={`${inputCls} w-28 text-right`} />
        <label className="flex items-center gap-1 text-[11px]">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Langsung dijual
        </label>
      </div>
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      <button type="submit" disabled={busy} className="flex h-9 cursor-pointer items-center justify-center gap-1.5 self-start rounded-xl border-0 bg-ink px-4 text-xs font-bold text-white disabled:opacity-60">
        {busy ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Plus aria-hidden size={14} />} Tambah paket
      </button>
    </form>
  );
}

function PackagesEditor() {
  const [list, setList] = useState<RoamingPackage[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => {
    fetchPackages(true)
      .then(setList)
      .catch((e: Error) => setErr(e.message));
  }, []);
  const save = async (p: RoamingPackage, patch: Partial<RoamingPackage>) => {
    setErr(null);
    setSaved(null);
    try {
      await adminUpdatePackage(p.id, patch);
      setList((l) => l?.map((x) => (x.id === p.id ? { ...x, ...patch } : x)) ?? null);
      setSaved(`${p.operator} ${patch.quota ?? p.quota} tersimpan.`);
    } catch (x) {
      setErr((x as Error).message);
    }
  };
  if (!list) return <p className="m-0 p-3 text-sm text-muted">{err ?? 'Memuat paket…'}</p>;
  return (
    <Card className="overflow-hidden">
      <NewPackageForm
        list={list}
        onAdded={(p) => {
          setList((l) => [...(l ?? []), p].sort((a, b) => a.sort - b.sort));
          setSaved(`Paket ${p.operator} ${p.quota} ditambahkan.`);
        }}
      />
      {err && <p className="m-0 px-3 pt-2 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      {saved && !err && <p className="m-0 px-3 pt-2 text-[11px] font-semibold text-pine">{saved}</p>}
      {OPERATORS.map((op) => {
        const rows = list.filter((p) => p.operator === op);
        if (rows.length === 0) return null;
        return (
          <div key={op}>
            <p className="m-0 bg-line-soft px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">{op}</p>
            {rows.map((p) => (
              <PackageRow key={p.id} p={p} onSave={save} />
            ))}
          </div>
        );
      })}
      <p className="m-0 px-3 py-2 text-[11px] leading-snug text-muted">
        Paket tidak dihapus agar riwayat pesanan tetap utuh; hapus centang <b>Jual</b> untuk menyembunyikannya. Pesanan lama tetap memakai kuota, masa aktif,
        dan harga saat dipesan.
      </p>
    </Card>
  );
}

const filterCls = 'h-10 w-full min-w-0 rounded-xl border border-line bg-white px-2.5 text-[13px] font-normal';

type DateBy = 'dipesan' | 'aktif';
type Period = 'semua' | 'hari_ini' | 'besok' | 'tujuh_hari' | 'bulan_ini' | 'pilih';
const PAGE_SIZE = 50;

const periodOptions = (by: DateBy): { value: Period; label: string }[] => [
  { value: 'semua', label: 'Semua tanggal' },
  { value: 'hari_ini', label: 'Hari ini' },
  ...(by === 'aktif' ? [{ value: 'besok' as const, label: 'Besok' }] : []),
  { value: 'tujuh_hari', label: by === 'aktif' ? '7 hari ke depan' : '7 hari terakhir' },
  { value: 'bulan_ini', label: 'Bulan ini' },
  { value: 'pilih', label: 'Pilih tanggal…' },
];

/** Rentang tanggal (YYYY-MM-DD) dari pilihan periode. */
function periodRange(p: Period, by: DateBy, from: string, to: string): { from: string | null; to: string | null } {
  const today = isoDate();
  if (p === 'hari_ini') return { from: today, to: today };
  if (p === 'besok') return { from: isoDate(1), to: isoDate(1) };
  if (p === 'tujuh_hari') return by === 'aktif' ? { from: today, to: isoDate(6) } : { from: isoDate(-6), to: today };
  if (p === 'bulan_ini') {
    const [y, m] = today.split('-').map(Number);
    return { from: `${today.slice(0, 8)}01`, to: `${today.slice(0, 8)}${new Date(y, m, 0).getDate()}` };
  }
  if (p === 'pilih') return { from: from || null, to: to || null };
  return { from: null, to: null };
}

export default function RoamingAdmin() {
  const [filter, setFilter] = useState<Filter>('perlu_tindakan');
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [operator, setOperator] = useState<Operator | ''>('');
  const [dateBy, setDateBy] = useState<DateBy>('dipesan');
  const [period, setPeriod] = useState<Period>('semua');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [orders, setOrders] = useState<RoamingOrder[] | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showPkg, setShowPkg] = useState(false);
  const [showAgents, setShowAgents] = useState(false);
  const [showWa, setShowWa] = useState(false);
  const [pendingApps, setPendingApps] = useState(0);
  useEffect(() => {
    adminFetchApplications('menunggu')
      .then((r) => setPendingApps(r.length))
      .catch(() => setPendingApps(0));
  }, [showAgents]);

  // Tunggu ketikan berhenti sebentar sebelum mencari ke database.
  useEffect(() => {
    const t = window.setTimeout(() => setSearch(typed.trim()), 350);
    return () => window.clearTimeout(t);
  }, [typed]);

  const badRange = period === 'pilih' && !!from && !!to && from > to;
  const range = periodRange(period, dateBy, from, to);
  const activeFilters = (operator ? 1 : 0) + (range.from || range.to ? 1 : 0);
  const narrowed = !!search || activeFilters > 0;
  const resetFilters = () => {
    setTyped('');
    setSearch('');
    setOperator('');
    setDateBy('dipesan');
    setPeriod('semua');
    setFrom('');
    setTo('');
  };

  // Hanya jawaban permintaan terakhir yang dipakai (filter bisa berganti saat memuat).
  const reqRef = useRef(0);
  const load = useCallback(() => {
    const req = ++reqRef.current;
    setErr(null);
    if (badRange) {
      setOrders([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    adminFetchOrders({ status: filter, search, operator: operator || null, dateBy, from: range.from, to: range.to, limit })
      .then((r) => {
        if (req !== reqRef.current) return;
        setOrders(r.orders);
        setTotal(r.total);
      })
      .catch((e: Error) => {
        if (req === reqRef.current) setErr(e.message);
      })
      .finally(() => {
        if (req === reqRef.current) setLoading(false);
      });
  }, [filter, search, operator, dateBy, range.from, range.to, limit, badRange]);

  // Filter berganti: kosongkan daftar dan mulai lagi dari halaman pertama.
  const key = [filter, search, operator, dateBy, range.from, range.to].join('|');
  const [shownKey, setShownKey] = useState(key);
  if (shownKey !== key) {
    setShownKey(key);
    setOrders(null);
    setLimit(PAGE_SIZE);
  }
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <Chips<Filter>
          label="Status pesanan"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'perlu_tindakan', label: 'Perlu tindakan' },
            { value: 'menunggu_bayar', label: 'Belum bayar' },
            { value: 'aktif', label: 'Aktif' },
            { value: 'dibatalkan', label: 'Batal' },
            { value: 'semua', label: 'Semua' },
          ]}
        />
        <button type="button" onClick={load} aria-label="Muat ulang" className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-white">
          <RefreshCw aria-hidden size={16} />
        </button>
      </div>
      <div className="flex gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3">
          <Search aria-hidden size={16} className="shrink-0 text-muted" />
          <span className="sr-only">Cari pesanan</span>
          <input
            type="search"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            maxLength={60}
            autoComplete="off"
            placeholder="Nama, nomor HP, atau kode"
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
          />
        </label>
        <button
          type="button"
          aria-expanded={showFilters}
          aria-controls="filter-pesanan"
          onClick={() => setShowFilters((v) => !v)}
          className={`flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-bold ${
            activeFilters ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
          }`}
        >
          <SlidersHorizontal aria-hidden size={16} /> Filter{activeFilters ? ` (${activeFilters})` : ''}
        </button>
      </div>
      {showFilters && (
        <Card className="p-3.5">
          <div id="filter-pesanan" className="grid grid-cols-2 gap-2.5 text-[12px]">
            <label className="col-span-2 flex flex-col gap-1 font-bold">
              Operator
              <select value={operator} onChange={(e) => setOperator(e.target.value as Operator | '')} className={filterCls}>
                <option value="">Semua operator</option>
                {OPERATORS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-1 font-bold">
              Berdasarkan
              <select
                value={dateBy}
                onChange={(e) => {
                  const by = e.target.value as DateBy;
                  setDateBy(by);
                  if (by === 'dipesan' && period === 'besok') setPeriod('semua');
                }}
                className={filterCls}
              >
                <option value="dipesan">Tanggal dipesan</option>
                <option value="aktif">Tanggal aktif</option>
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-1 font-bold">
              Periode
              <select value={period} onChange={(e) => setPeriod(e.target.value as Period)} className={filterCls}>
                {periodOptions(dateBy).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            {period === 'pilih' && (
              <>
                <label className="flex min-w-0 flex-col gap-1 font-bold">
                  Dari
                  <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={filterCls} />
                </label>
                <label className="flex min-w-0 flex-col gap-1 font-bold">
                  Sampai
                  <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={filterCls} />
                </label>
              </>
            )}
            {badRange && <p className="col-span-2 m-0 font-semibold text-[#9B1C14]">Tanggal "Dari" harus sebelum "Sampai".</p>}
          </div>
        </Card>
      )}
      {orders && !err && (orders.length > 0 || narrowed) && (
        <div className="flex min-h-6 items-center justify-between gap-2 px-1 text-[12px]">
          <p className="m-0 text-muted" role="status">
            {total > orders.length ? `Menampilkan ${orders.length} dari ${total} pesanan` : `${total} pesanan`}
          </p>
          {narrowed && (
            <button type="button" onClick={resetFilters} className="cursor-pointer border-0 bg-transparent p-1 text-[12px] font-bold text-ink underline">
              Hapus filter
            </button>
          )}
        </div>
      )}
      {err && (
        <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
          {err}
          {/roaming_orders|does not exist|schema cache/i.test(err) && ' — jalankan supabase/migrations/0008_roaming_pesanan.sql di SQL Editor Supabase.'}
        </p>
      )}
      {!orders && !err && <p className="m-0 p-4 text-center text-sm text-muted">Memuat pesanan…</p>}
      {orders && orders.length === 0 && (
        <Card className="p-4">
          <p className="m-0 text-sm text-muted">Tidak ada pesanan pada filter ini.</p>
          {narrowed && !badRange && filter !== 'semua' && (
            <button type="button" onClick={() => setFilter('semua')} className="mt-3 h-10 cursor-pointer rounded-xl border border-ink bg-white px-4 text-[13px] font-bold">
              Cari di semua status
            </button>
          )}
        </Card>
      )}
      {orders?.map((o) => (
        <OrderCard
          key={o.id}
          o={o}
          onChange={(n) => setOrders((l) => l?.map((x) => (x.id === n.id ? n : x)) ?? null)}
          onDeleted={(id) => {
            setOrders((l) => l?.filter((x) => x.id !== id) ?? null);
            setTotal((n) => Math.max(0, n - 1));
          }}
        />
      ))}
      {orders && orders.length > 0 && total > orders.length && (
        <button
          type="button"
          disabled={loading}
          onClick={() => setLimit((n) => n + PAGE_SIZE)}
          className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-line bg-white text-sm font-bold disabled:opacity-60"
        >
          {loading && <Loader2 aria-hidden size={14} className="animate-spin" />} Muat {Math.min(PAGE_SIZE, total - orders.length)} pesanan lagi
        </button>
      )}

      <button
        type="button"
        onClick={() => setShowPkg((v) => !v)}
        className="mt-2 flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-ink bg-white text-sm font-bold"
      >
        {showPkg ? 'Sembunyikan' : 'Atur'} harga & paket
      </button>
      {showPkg && <PackagesEditor />}
      <button
        type="button"
        onClick={() => setShowAgents((v) => !v)}
        className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-ink bg-white text-sm font-bold"
      >
        {showAgents ? 'Sembunyikan' : 'Lihat'} agen & komisi
        {pendingApps > 0 && <span className="rounded-full bg-gold px-2 text-[11px] font-extrabold">{pendingApps} pendaftar baru</span>}
      </button>
      {showAgents && <RoamingAgentAdmin />}
      <button
        type="button"
        onClick={() => setShowWa((v) => !v)}
        className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-ink bg-white text-sm font-bold"
      >
        {showWa ? 'Sembunyikan' : 'Atur'} kabar WhatsApp otomatis
      </button>
      {showWa && <RoamingWaAdmin />}
      <p className="m-0 px-1 text-[11px] leading-snug text-muted">
        Alur: pengguna bayar (QRIS/transfer) & unggah bukti → <b>Verifikasi bayar</b> (status: pembayaran diterima) → suntik paket ke nomor pengguna → <b>Tandai aktif</b>. Semua
        perubahan langsung terlihat di aplikasi pengguna.
      </p>
    </div>
  );
}
