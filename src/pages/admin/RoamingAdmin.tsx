/**
 * Dasbor Admin → Roaming: verifikasi bukti transfer, tandai paket aktif, batalkan,
 * dan atur harga/ketersediaan paket.
 */
import { ahad } from '../../lib/hari';
import { useCallback, useEffect, useState } from 'react';
import { Check, FileText, Loader2, MessageCircle, RefreshCw } from 'lucide-react';
import { Card, Chips } from '../../components/ui';
import {
  STATUS_LABEL,
  adminFetchOrders,
  adminSetStatus,
  adminUpdatePackage,
  fetchPackages,
  proofUrl,
  rupiah,
  waLink,
  BANKS,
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

function OrderCard({ o, onChange }: { o: RoamingOrder; onChange: (o: RoamingOrder) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const local = `0${o.phone.slice(2)}`;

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
        <span className="text-muted">Transfer</span>
        <span className="text-right font-bold text-[#8A5A00]">
          {rupiah(o.amount)} · {o.bank.toUpperCase()}
        </span>
        <span className="text-muted">Dipesan</span>
        <span className="text-right">{when(o.created_at)}</span>
        {o.paid_at && (
          <>
            <span className="text-muted">Bukti dikirim</span>
            <span className="text-right">{when(o.paid_at)}</span>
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
            <FileText aria-hidden size={14} /> Bukti transfer
          </button>
        )}
        <a
          href={waLink(`Assalamu'alaikum ${o.customer_name}, terkait pesanan roaming ${o.code} (${o.operator} ${o.quota}) di Haramain Life:`, o.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} border border-line bg-white text-ink no-underline`}
        >
          <MessageCircle aria-hidden size={14} /> WA pengguna
        </a>
        {(o.status === 'menunggu_verifikasi' || o.status === 'menunggu_bayar') && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('diproses', `Dana ${rupiah(o.amount)} sudah masuk ke ${BANKS[o.bank].name}?`)}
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
      </div>
    </Card>
  );
}

function PackagesEditor() {
  const [list, setList] = useState<RoamingPackage[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    fetchPackages(true)
      .then(setList)
      .catch((e: Error) => setErr(e.message));
  }, []);
  const save = async (p: RoamingPackage, patch: Partial<RoamingPackage>) => {
    setErr(null);
    try {
      await adminUpdatePackage(p.id, patch);
      setList((l) => l?.map((x) => (x.id === p.id ? { ...x, ...patch } : x)) ?? null);
    } catch (x) {
      setErr((x as Error).message);
    }
  };
  if (!list) return <p className="m-0 p-3 text-sm text-muted">{err ?? 'Memuat paket…'}</p>;
  return (
    <Card className="overflow-hidden">
      {err && <p className="m-0 px-3 pt-2 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      {list.map((p) => (
        <div key={p.id} className="flex items-center gap-2 border-b border-line-soft px-3 py-2 text-[12px] last:border-b-0">
          <span className={`min-w-0 flex-1 truncate font-bold ${p.active ? '' : 'text-muted line-through'}`}>
            {p.operator} {p.quota} · {p.days}h
          </span>
          <input
            type="number"
            defaultValue={p.price}
            step={1000}
            min={1000}
            aria-label={`Harga ${p.operator} ${p.quota}`}
            onBlur={(e) => {
              const v = Number(e.target.value);
              if (v && v !== p.price) save(p, { price: v });
            }}
            className="h-8 w-24 rounded-lg border border-line px-2 text-right tabular-nums"
          />
          <label className="flex items-center gap-1 text-[11px]">
            <input type="checkbox" checked={p.active} onChange={(e) => save(p, { active: e.target.checked })} /> Jual
          </label>
        </div>
      ))}
    </Card>
  );
}

export default function RoamingAdmin() {
  const [filter, setFilter] = useState<Filter>('perlu_tindakan');
  const [orders, setOrders] = useState<RoamingOrder[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [showPkg, setShowPkg] = useState(false);

  const load = useCallback(() => {
    setErr(null);
    adminFetchOrders(filter)
      .then(setOrders)
      .catch((e: Error) => setErr(e.message));
  }, [filter]);
  useEffect(() => {
    setOrders(null);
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
        </Card>
      )}
      {orders?.map((o) => (
        <OrderCard key={o.id} o={o} onChange={(n) => setOrders((l) => l?.map((x) => (x.id === n.id ? n : x)) ?? null)} />
      ))}

      <button
        type="button"
        onClick={() => setShowPkg((v) => !v)}
        className="mt-2 flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-ink bg-white text-sm font-bold"
      >
        {showPkg ? 'Sembunyikan' : 'Atur'} harga & paket
      </button>
      {showPkg && <PackagesEditor />}
      <p className="m-0 px-1 text-[11px] leading-snug text-muted">
        Alur: pengguna transfer & unggah bukti → <b>Verifikasi bayar</b> (status: pembayaran diterima) → suntik paket ke nomor pengguna → <b>Tandai aktif</b>. Semua
        perubahan langsung terlihat di aplikasi pengguna.
      </p>
    </div>
  );
}
