/**
 * Dasbor Admin → Store: proses pesanan (isi ongkir, verifikasi bayar, kirim + resi,
 * selesai, batal) dan kelola produk (harga, stok, foto, PDF e-book, aktif/nonaktif).
 */
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { BookOpen, Check, Copy, FileText, Gift, ImagePlus, Loader2, MessageCircle, PackageCheck, Plus, RefreshCw, Truck } from 'lucide-react';
import { Card, Chips } from '../../components/ui';
import { BANKS, rupiah, waLink } from '../../lib/roaming';
import {
  STORE_STATUS,
  adminFetchStoreOrders,
  adminSaveProduct,
  adminSetShipping,
  adminSetStoreStatus,
  adminUploadProductFile,
  fetchProducts,
  imageUrl,
  storeProofUrl,
  type AdminFilter,
  type StoreOrder,
  type StoreProduct,
} from '../../lib/store';

const when = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }).format(new Date(iso))
    : '—';

const btn = 'flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold disabled:opacity-50';
const inp = 'h-10 w-full rounded-xl border border-line bg-white px-3 text-[13px] outline-none focus:border-ink';

const COURIERS = ['JNE', 'J&T', 'SiCepat', 'AnterAja', 'Pos Indonesia', 'TIKI', 'Ninja Xpress', 'Lion Parcel', 'Wahana', 'GoSend', 'GrabExpress'];

function OrderCard({ o, onChange }: { o: StoreOrder; onChange: (o: StoreOrder) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [shipForm, setShipForm] = useState(false);
  const [courier, setCourier] = useState('JNE');
  const [resi, setResi] = useState('');
  const local = `0${o.phone.slice(2)}`;
  const fullAddr = o.address ? `${o.customer_name} (${local})\n${o.address}, ${o.city}, ${o.province} ${o.postal_code}` : '';

  const go = async (key: string, fn: () => Promise<StoreOrder>) => {
    setBusy(key);
    setErr(null);
    try {
      onChange(await fn());
      setShipForm(false);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const setShipping = () => {
    const v = window.prompt(`Ongkir ke ${o.city ?? '-'}, ${o.province ?? '-'} (angka rupiah, mis. 25000):`, o.shipping_cost ? String(o.shipping_cost) : '');
    if (v === null) return;
    const n = Number(v.replace(/\D/g, ''));
    if (!Number.isFinite(n) || v.trim() === '') return setErr('Ongkir harus angka.');
    go('ongkir', () => adminSetShipping(o.id, n));
  };

  const withNote = (status: 'menunggu_bayar' | 'dibatalkan', ask: string) => {
    const n = window.prompt(ask);
    if (n === null) return;
    go(status, () => adminSetStoreStatus(o.id, status, { note: n }));
  };

  const ship = (e: FormEvent) => {
    e.preventDefault();
    if (!resi.trim()) return;
    go('dikirim', () => adminSetStoreStatus(o.id, 'dikirim', { courier, tracking: resi.trim() }));
  };

  const canVerify = o.amount !== null && (o.status === 'menunggu_verifikasi' || o.status === 'menunggu_bayar');

  return (
    <Card className="flex flex-col gap-2 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 flex items-center gap-1.5 text-[13px] font-extrabold">
            {o.has_physical ? <Gift aria-hidden size={14} /> : <BookOpen aria-hidden size={14} />} {o.customer_name}
          </p>
          <p className="m-0 font-mono text-[11px] text-muted">{o.code}</p>
        </div>
        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${STORE_STATUS[o.status].tone}`}>{STORE_STATUS[o.status].id}</span>
      </div>
      <ul className="m-0 list-none rounded-xl bg-sand p-2.5 text-[12px]">
        {o.items.map((i) => (
          <li key={i.product_id} className="flex justify-between gap-2">
            <span>
              {i.name} <span className="text-muted">× {i.qty}</span>
            </span>
            <span className="font-bold">{rupiah(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]">
        <span className="text-muted">Subtotal</span>
        <span className="text-right font-bold">{rupiah(o.subtotal)}</span>
        {o.has_physical && (
          <>
            <span className="text-muted">Ongkir</span>
            <span className="text-right font-bold">{o.shipping_cost === null ? '— belum diisi' : rupiah(o.shipping_cost)}</span>
          </>
        )}
        <span className="text-muted">Transfer</span>
        <span className="text-right font-bold text-[#8A5A00]">{o.amount === null ? '—' : `${rupiah(o.amount)} · ${o.bank.toUpperCase()}`}</span>
        <span className="text-muted">Dipesan</span>
        <span className="text-right">{when(o.created_at)}</span>
        {o.paid_at && (
          <>
            <span className="text-muted">Bukti dikirim</span>
            <span className="text-right">{when(o.paid_at)}</span>
          </>
        )}
        {o.tracking_no && (
          <>
            <span className="text-muted">Resi</span>
            <span className="text-right font-mono font-bold">
              {o.courier} · {o.tracking_no}
            </span>
          </>
        )}
      </div>
      {o.has_physical && fullAddr && (
        <div className="flex items-start gap-2 rounded-xl border border-line p-2.5 text-[12px] leading-snug">
          <span className="flex-1 whitespace-pre-line">{fullAddr}</span>
          <button
            type="button"
            aria-label="Salin alamat"
            onClick={() => navigator.clipboard?.writeText(fullAddr)}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-white"
          >
            <Copy aria-hidden size={14} />
          </button>
        </div>
      )}
      {o.note && <p className="m-0 text-[11px] text-muted">Catatan pembeli: {o.note}</p>}
      {o.admin_note && <p className="m-0 rounded-lg bg-sand px-2.5 py-1.5 text-[11px]">Catatan admin: {o.admin_note}</p>}
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}

      {shipForm && (
        <form onSubmit={ship} className="flex flex-col gap-2 rounded-xl border border-ink p-2.5">
          <div className="grid grid-cols-[1fr_1.4fr] gap-2">
            <select value={courier} onChange={(e) => setCourier(e.target.value)} aria-label="Kurir" className={inp}>
              {COURIERS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input value={resi} onChange={(e) => setResi(e.target.value)} placeholder="Nomor resi" aria-label="Nomor resi" maxLength={60} required className={inp} />
          </div>
          <button type="submit" disabled={!!busy || !resi.trim()} className={`${btn} justify-center border-0 bg-ink text-white`}>
            {busy === 'dikirim' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Truck aria-hidden size={14} />} Simpan & tandai dikirim
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {o.proof_path && (
          <button
            type="button"
            onClick={async () => {
              try {
                window.open(await storeProofUrl(o.proof_path as string), '_blank', 'noopener');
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
          href={waLink(`Assalamu'alaikum ${o.customer_name}, terkait pesanan Store ${o.code} di Haramain Life:`, o.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} border border-line bg-white text-ink no-underline`}
        >
          <MessageCircle aria-hidden size={14} /> WA pembeli
        </a>
        {o.has_physical && (o.status === 'menunggu_ongkir' || o.status === 'menunggu_bayar') && (
          <button type="button" disabled={!!busy} onClick={setShipping} className={`${btn} border-0 bg-[#7B2A8C] text-white`}>
            {busy === 'ongkir' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Truck aria-hidden size={14} />}
            {o.shipping_cost === null ? 'Isi ongkir' : 'Ubah ongkir'}
          </button>
        )}
        {canVerify && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() =>
              window.confirm(`Dana ${rupiah(o.amount!)} sudah masuk ke ${BANKS[o.bank].name}?${o.has_physical ? '' : '\nE-book langsung bisa diunduh pembeli.'}`) &&
              go('verif', () => adminSetStoreStatus(o.id, o.has_physical ? 'diproses' : 'selesai'))
            }
            className={`${btn} border-0 bg-pine text-white`}
          >
            {busy === 'verif' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Check aria-hidden size={14} />} Verifikasi bayar
          </button>
        )}
        {o.status === 'menunggu_verifikasi' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => withNote('menunggu_bayar', 'Alasan bukti ditolak (terlihat oleh pembeli):')}
            className={`${btn} border border-[#F2B8B5] bg-white text-[#9B1C14]`}
          >
            Tolak bukti
          </button>
        )}
        {o.status === 'diproses' && o.has_physical && !shipForm && (
          <button type="button" disabled={!!busy} onClick={() => setShipForm(true)} className={`${btn} border-0 bg-gold text-ink`}>
            <Truck aria-hidden size={14} /> Kirim + resi
          </button>
        )}
        {o.status === 'dikirim' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => window.confirm('Tandai pesanan sudah diterima pembeli?') && go('selesai', () => adminSetStoreStatus(o.id, 'selesai'))}
            className={`${btn} border-0 bg-pine text-white`}
          >
            {busy === 'selesai' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <PackageCheck aria-hidden size={14} />} Tandai diterima
          </button>
        )}
        {o.status !== 'selesai' && o.status !== 'dibatalkan' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => withNote('dibatalkan', 'Alasan pembatalan (terlihat oleh pembeli):')}
            className={`${btn} border-0 bg-transparent text-[#9B1C14]`}
          >
            Batalkan
          </button>
        )}
      </div>
    </Card>
  );
}

const slug = (s: string) =>
  `${s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30) || 'produk'}-${Math.random().toString(36).slice(2, 6)}`;

function ProductForm({ p, isNew, onSaved, onClose }: { p: StoreProduct; isNew: boolean; onSaved: (p: StoreProduct) => void; onClose: () => void }) {
  const [f, setF] = useState<StoreProduct>(p);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof StoreProduct>(k: K, v: StoreProduct[K]) => setF((x) => ({ ...x, [k]: v }));

  const upload = async (kind: 'image' | 'pdf', file?: File) => {
    if (!file) return;
    setBusy(kind);
    setErr(null);
    try {
      const path = await adminUploadProductFile(kind, f.id, file);
      set(kind === 'image' ? 'image_path' : 'file_path', path);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy('save');
    setErr(null);
    try {
      const { id, category, name_id, name_en, meta_id, meta_en, desc_id, desc_en, price, stock, image_path, file_path, tone, active, sort } = f;
      onSaved(
        await adminSaveProduct(
          { id, category, name_id, name_en, meta_id, meta_en, desc_id, desc_en, price, stock: category === 'ebook' ? null : stock, image_path, file_path, tone, active, sort },
          isNew,
        ),
      );
      onClose();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const lbl = 'flex flex-col gap-1 text-[11px] font-bold text-muted';
  const img = imageUrl(f.image_path);
  return (
    <form onSubmit={save} className="flex flex-col gap-2.5 border-t border-line-soft bg-sand p-3">
      <div className="grid grid-cols-2 gap-2">
        <label className={lbl}>
          Kategori
          <select value={f.category} onChange={(e) => set('category', e.target.value as StoreProduct['category'])} className={inp} disabled={!isNew}>
            <option value="ebook">E-book (PDF)</option>
            <option value="gift">Oleh-oleh (dikirim)</option>
          </select>
        </label>
        <label className={lbl}>
          Harga (Rp)
          <input type="number" min={0} step={500} value={f.price} onChange={(e) => set('price', Number(e.target.value))} className={inp} required />
        </label>
      </div>
      <label className={lbl}>
        Nama produk
        <input value={f.name_id} onChange={(e) => set('name_id', e.target.value)} className={inp} required minLength={2} maxLength={120} />
      </label>
      <label className={lbl}>
        Nama (English, opsional)
        <input value={f.name_en} onChange={(e) => set('name_en', e.target.value)} className={inp} maxLength={120} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className={lbl}>
          Keterangan singkat
          <input value={f.meta_id} onChange={(e) => set('meta_id', e.target.value)} className={inp} maxLength={60} placeholder="PDF · 40 halaman" />
        </label>
        <label className={lbl}>
          Keterangan (EN)
          <input value={f.meta_en} onChange={(e) => set('meta_en', e.target.value)} className={inp} maxLength={60} />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {f.category === 'gift' && (
          <label className={lbl}>
            Stok
            <input
              type="number"
              min={0}
              value={f.stock ?? ''}
              placeholder="∞"
              onChange={(e) => set('stock', e.target.value === '' ? null : Math.max(0, Number(e.target.value)))}
              className={inp}
            />
          </label>
        )}
        <label className={lbl}>
          Warna kartu
          <select value={f.tone} onChange={(e) => set('tone', e.target.value as StoreProduct['tone'])} className={inp}>
            <option value="dark">Gelap</option>
            <option value="gold">Krem</option>
            <option value="mint">Hijau</option>
          </select>
        </label>
        <label className={lbl}>
          Urutan
          <input type="number" value={f.sort} onChange={(e) => set('sort', Number(e.target.value))} className={inp} />
        </label>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
          {img ? <img src={img} alt="" className="size-full object-cover" /> : <ImagePlus aria-hidden size={22} className="m-auto mt-5 text-muted" />}
        </div>
        <input ref={imgRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => upload('image', e.target.files?.[0])} />
        <button type="button" disabled={!!busy} onClick={() => imgRef.current?.click()} className={`${btn} border border-line bg-white`}>
          {busy === 'image' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <ImagePlus aria-hidden size={14} />} {f.image_path ? 'Ganti foto' : 'Unggah foto'}
        </button>
        <span className="text-[10px] text-muted">JPG/PNG/WEBP, maks. 5 MB</span>
      </div>
      {f.category === 'ebook' && (
        <div className="flex items-center gap-2.5">
          <input ref={pdfRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => upload('pdf', e.target.files?.[0])} />
          <button type="button" disabled={!!busy} onClick={() => pdfRef.current?.click()} className={`${btn} border border-line bg-white`}>
            {busy === 'pdf' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <FileText aria-hidden size={14} />} {f.file_path ? 'Ganti PDF' : 'Unggah PDF'}
          </button>
          <span className={`text-[11px] font-bold ${f.file_path ? 'text-pine' : 'text-[#9B1C14]'}`}>{f.file_path ? '✓ PDF terpasang' : 'Belum ada PDF'}</span>
        </div>
      )}

      <label className="flex items-center gap-2 text-[13px] font-bold">
        <input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} className="size-4 accent-[#13261D]" /> Tampilkan & jual di Store
      </label>
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={!!busy} className={`${btn} flex-1 justify-center border-0 bg-ink text-white`}>
          {busy === 'save' ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Check aria-hidden size={14} />} Simpan
        </button>
        <button type="button" onClick={onClose} className={`${btn} border border-line bg-white`}>
          Tutup
        </button>
      </div>
    </form>
  );
}

function ProductsEditor() {
  const [list, setList] = useState<StoreProduct[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<StoreProduct | null>(null);

  useEffect(() => {
    fetchProducts(true)
      .then(setList)
      .catch((e: Error) => setErr(e.message));
  }, []);

  const newDraft = () => {
    const d: StoreProduct = {
      id: slug('produk'),
      category: 'gift',
      name_id: '',
      name_en: '',
      meta_id: 'Dikirim dari Indonesia',
      meta_en: 'Ships from Indonesia',
      desc_id: '',
      desc_en: '',
      price: 0,
      stock: null,
      image_path: null,
      file_path: null,
      tone: 'mint',
      active: false,
      sort: ((list ?? []).reduce((m, p) => Math.max(m, p.sort), 0) || 0) + 10,
    };
    setDraft(d);
    setOpen(null);
  };

  if (!list) return <p className="m-0 p-3 text-sm text-muted">{err ?? 'Memuat produk…'}</p>;
  return (
    <div className="flex flex-col gap-2">
      <Card className="overflow-hidden">
        {list.map((p) => (
          <div key={p.id} className="border-b border-line-soft last:border-b-0">
            <button
              type="button"
              onClick={() => {
                setOpen(open === p.id ? null : p.id);
                setDraft(null);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 border-0 bg-white px-3 py-2.5 text-left"
            >
              <span className="size-10 shrink-0 overflow-hidden rounded-lg bg-mint">
                {imageUrl(p.image_path) ? (
                  <img src={imageUrl(p.image_path)!} alt="" className="size-full object-cover" />
                ) : p.category === 'ebook' ? (
                  <BookOpen aria-hidden size={18} className="m-auto mt-2.5 text-pine" />
                ) : (
                  <Gift aria-hidden size={18} className="m-auto mt-2.5 text-pine" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-[13px] font-bold ${p.active ? 'text-ink' : 'text-muted'}`}>{p.name_id}</span>
                <span className="block text-[11px] text-muted">
                  {p.price ? rupiah(p.price) : 'Harga belum diisi'}
                  {p.category === 'gift' && p.stock !== null ? ` · stok ${p.stock}` : ''}
                  {p.category === 'ebook' && !p.file_path ? ' · PDF belum ada' : ''}
                </span>
              </span>
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${p.active ? 'bg-pine text-white' : 'bg-line text-muted'}`}>
                {p.active ? 'DIJUAL' : 'NONAKTIF'}
              </span>
            </button>
            {open === p.id && (
              <ProductForm
                p={p}
                isNew={false}
                onSaved={(n) => setList((l) => l?.map((x) => (x.id === n.id ? n : x)) ?? null)}
                onClose={() => setOpen(null)}
              />
            )}
          </div>
        ))}
        {draft && (
          <ProductForm
            p={draft}
            isNew
            onSaved={(n) => setList((l) => [...(l ?? []), n])}
            onClose={() => setDraft(null)}
          />
        )}
      </Card>
      {!draft && (
        <button type="button" onClick={newDraft} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-ink bg-white text-sm font-bold">
          <Plus aria-hidden size={16} /> Tambah produk
        </button>
      )}
      <p className="m-0 px-1 text-[11px] leading-snug text-muted">
        Produk baru bisa diaktifkan setelah harga diisi (min. Rp1.000) dan, untuk e-book, PDF sudah diunggah. Stok oleh-oleh berkurang otomatis saat pembayaran
        diverifikasi; kosongkan stok bila tidak dibatasi.
      </p>
    </div>
  );
}

export default function StoreAdmin() {
  const [view, setView] = useState<'orders' | 'products'>('orders');
  const [filter, setFilter] = useState<AdminFilter>('perlu_tindakan');
  const [orders, setOrders] = useState<StoreOrder[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(() => {
    setErr(null);
    adminFetchStoreOrders(filter)
      .then(setOrders)
      .catch((e: Error) => setErr(e.message));
  }, [filter]);
  useEffect(() => {
    if (view !== 'orders') return;
    setOrders(null);
    load();
  }, [load, view]);

  return (
    <div className="flex flex-col gap-3">
      <Chips<'orders' | 'products'>
        label="Bagian Store"
        value={view}
        onChange={setView}
        options={[
          { value: 'orders', label: 'Pesanan' },
          { value: 'products', label: 'Produk' },
        ]}
      />
      {view === 'products' ? (
        <ProductsEditor />
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <Chips<AdminFilter>
              label="Status pesanan"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'perlu_tindakan', label: 'Perlu tindakan' },
                { value: 'menunggu_bayar', label: 'Belum bayar' },
                { value: 'dikirim', label: 'Dikirim' },
                { value: 'selesai', label: 'Selesai' },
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
              {/store_orders|does not exist|schema cache/i.test(err) && ' — jalankan supabase/migrations/0009_store_pesanan.sql di SQL Editor Supabase.'}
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
          <p className="m-0 px-1 text-[11px] leading-snug text-muted">
            Alur oleh-oleh: <b>Isi ongkir</b> → pembeli transfer & unggah bukti → <b>Verifikasi bayar</b> → kemas → <b>Kirim + resi</b> → pembeli konfirmasi diterima
            (atau <b>Tandai diterima</b>). E-book: setelah <b>Verifikasi bayar</b>, PDF langsung bisa diunduh pembeli.
          </p>
        </>
      )}
    </div>
  );
}
