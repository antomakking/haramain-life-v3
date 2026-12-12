/**
 * Store: e-book & oleh-oleh. Katalog dari database (dikelola admin), keranjang,
 * checkout (transfer + verifikasi admin), dan "Pesanan saya".
 * Rincian, pembayaran, unduhan e-book & lacak kiriman di /store/pesanan/:id.
 * Sementara hanya admin; pengguna lain melihat "Segera rilis".
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookOpen, ChevronRight, Download, Gift, Loader2, Minus, Plus, Search, ShoppingCart, Trash2, Truck, X } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { useAuth } from '../state/Auth';
import { trackEvent } from '../lib/analytics';
import { BANKS, rupiah, waLink, type BankKey } from '../lib/roaming';
import {
  STORE_STATUS,
  createStoreOrder,
  fetchMyStoreOrders,
  fetchProducts,
  imageUrl,
  itemName,
  productMeta,
  productName,
  type StoreOrder,
  type StoreProduct,
} from '../lib/store';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page, SectionTitle } from '../components/ui';

type Cat = 'all' | StoreProduct['category'];

const tone: Record<StoreProduct['tone'], { bg: string; icon: string }> = {
  dark: { bg: 'bg-ink', icon: 'text-gold' },
  gold: { bg: 'bg-cream', icon: 'text-ink' },
  mint: { bg: 'bg-mint', icon: 'text-pine' },
};

const L = {
  myOrders: { id: 'Pesanan saya', en: 'My orders' },
  soldOut: { id: 'Stok habis', en: 'Sold out' },
  inCart: { id: 'Di keranjang', en: 'In cart' },
  stockLeft: { id: 'Sisa {n}', en: '{n} left' },
  cartTitle: { id: 'Keranjang belanja', en: 'Shopping cart' },
  cartEmpty: { id: 'Keranjang masih kosong.', en: 'Your cart is empty.' },
  unpaid: { id: 'Pesanan belum dibayar', en: 'Unpaid orders' },
  payNow: { id: 'Lanjut bayar', en: 'Pay now' },
  seeOrder: { id: 'Lihat', en: 'View' },
  newItems: { id: 'Barang baru di keranjang', en: 'New items in cart' },
  unpaidBanner: { id: '{n} pesanan belum dibayar', en: '{n} unpaid order(s)' },
  subtotal: { id: 'Subtotal', en: 'Subtotal' },
  shipNote: {
    id: 'Ongkir oleh-oleh dihitung admin sesuai alamat Anda, lalu total pembayaran muncul di halaman pesanan.',
    en: 'Shipping for souvenirs is calculated by an admin for your address; the total then appears on the order page.',
  },
  ebookNote: { id: 'E-book bisa diunduh setelah pembayaran diverifikasi.', en: 'E-books can be downloaded once payment is verified.' },
  buyer: { id: 'Data pemesan', en: 'Buyer details' },
  name: { id: 'Nama penerima', en: 'Recipient name' },
  phone: { id: 'Nomor HP / WhatsApp', en: 'Phone / WhatsApp' },
  phoneBad: { id: 'Nomor belum valid (awali 08 atau 628, 10–14 digit).', en: 'Invalid number (start with 08 or 628, 10–14 digits).' },
  address: { id: 'Alamat lengkap (jalan, no. rumah, RT/RW, kelurahan, kecamatan)', en: 'Full address (street, house no., district)' },
  city: { id: 'Kota/Kabupaten', en: 'City/Regency' },
  province: { id: 'Provinsi', en: 'Province' },
  postal: { id: 'Kode pos', en: 'Postal code' },
  note: { id: 'Catatan (opsional)', en: 'Note (optional)' },
  bank: { id: 'Bayar ke rekening', en: 'Pay to account' },
  submit: { id: 'Buat pesanan', en: 'Place order' },
  sending: { id: 'Membuat pesanan…', en: 'Placing order…' },
  close: { id: 'Tutup', en: 'Close' },
  remove: { id: 'Hapus', en: 'Remove' },
  soon: { id: 'SEGERA RILIS', en: 'COMING SOON' },
  soonTitle: { id: 'Belanja e-book & oleh-oleh segera dibuka', en: 'E-book & souvenir shopping is coming soon' },
  soonDesc: {
    id: 'Sebentar lagi Anda bisa membeli e-book panduan ibadah dan oleh-oleh khas Tanah Suci, membayar, lalu memantau pesanan sampai diterima langsung di Haramain Life.',
    en: 'Soon you can buy worship guide e-books and Holy Land souvenirs, pay, and track your order until it arrives, right in Haramain Life.',
  },
  help: { id: 'Tanya admin via WhatsApp', en: 'Ask an admin on WhatsApp' },
  loadErr: { id: 'Produk belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Products could not be loaded. Check your connection and try again.' },
  retry: { id: 'Coba lagi', en: 'Retry' },
  emptyAdmin: {
    id: 'Belum ada produk aktif. Lengkapi harga, foto & PDF lalu aktifkan di Dasbor Admin → Store.',
    en: 'No active products yet. Complete price, photo & PDF and activate them in Admin → Store.',
  },
  manage: { id: 'Kelola produk', en: 'Manage products' },
  items: { id: '{n} barang', en: '{n} items' },
};

const phoneOk = (v: string) => {
  let d = v.replace(/\D/g, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  return /^628[1-9]\d{7,11}$/.test(d);
};

export function StoreStatusChip({ status, lang }: { status: StoreOrder['status']; lang: 'id' | 'en' }) {
  const s = STORE_STATUS[status];
  return <span className={`inline-block self-start rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${s.tone}`}>{pick(s, lang)}</span>;
}

export function ProductThumb({ p, className = 'h-[120px]', iconSize = 44 }: { p: StoreProduct; className?: string; iconSize?: number }) {
  const src = imageUrl(p.image_path);
  const Icon = p.category === 'ebook' ? BookOpen : Gift;
  return src ? (
    <img src={src} alt="" loading="lazy" className={`w-full object-cover ${className}`} />
  ) : (
    <div className={`flex w-full items-center justify-center ${tone[p.tone].bg} ${className}`}>
      <Icon aria-hidden size={iconSize} strokeWidth={1.5} className={tone[p.tone].icon} />
    </div>
  );
}

export default function StorePage() {
  const { adminCan, loading } = useAuth();
  const isAdmin = adminCan('store');
  const { t } = useI18n();
  if (loading) return <PageHeader title={t('store_title')} back={false} />;
  return isAdmin ? <StoreShop /> : <ComingSoon />;
}

function ComingSoon() {
  const { t, lang } = useI18n();
  return (
    <>
      <PageHeader title={t('store_title')} back={false} />
      <Page>
        <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
              <ShoppingCart aria-hidden size={24} className="text-ink" />
            </span>
            <span className="rounded-lg border border-gold/60 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-gold">{pick(L.soon, lang)}</span>
          </div>
          <h2 className="m-0 text-xl leading-snug font-extrabold">{pick(L.soonTitle, lang)}</h2>
          <p className="m-0 text-[13px] leading-relaxed text-sub">{pick(L.soonDesc, lang)}</p>
        </section>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { Icon: Download, id: 'E-book langsung diunduh', en: 'Instant e-book download' },
            { Icon: Truck, id: 'Oleh-oleh dikirim ke rumah', en: 'Souvenirs shipped home' },
          ].map(({ Icon, ...txt }) => (
            <Card key={txt.id} className="p-3.5">
              <Icon aria-hidden size={20} className="text-pine" />
              <p className="m-0 mt-1.5 text-[13px] font-extrabold">{pick(txt, lang)}</p>
            </Card>
          ))}
        </div>
      </Page>
    </>
  );
}

function StoreShop() {
  const { t, lang } = useI18n();
  const { cart, addToCart, setCartQty } = useAppState();
  const [products, setProducts] = useState<StoreProduct[] | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [cat, setCat] = useState<Cat>('all');
  const [q, setQ] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  const load = () => {
    setLoadErr(false);
    fetchProducts()
      .then(setProducts)
      .catch(() => setLoadErr(true));
    fetchMyStoreOrders()
      .then(setOrders)
      .catch(() => {});
  };
  useEffect(load, []);

  // Rapikan keranjang sesuai katalog terbaru: buang produk yang sudah tidak dijual
  // (termasuk sisa katalog lama), e-book maks. 1, oleh-oleh tidak melebihi stok.
  useEffect(() => {
    if (!products) return;
    Object.entries(cart).forEach(([id, qty]) => {
      const p = products.find((x) => x.id === id);
      const max = !p ? 0 : p.category === 'ebook' ? 1 : p.stock ?? 20;
      if (qty > max) setCartQty(id, max);
    });
  }, [products, cart, setCartQty]);

  // Angka keranjang hanya dihitung dari produk yang memang ada & tersedia
  const cartCount = products
    ? Object.entries(cart).reduce((n, [id, qty]) => (products.some((p) => p.id === id) ? n + qty : n), 0)
    : 0;

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (products ?? []).filter(
      (p) => (cat === 'all' || p.category === cat) && (!term || productName(p, lang).toLowerCase().includes(term)),
    );
  }, [products, cat, q, lang]);

  const title = cat === 'all' ? t('all_products') : cat === 'ebook' ? t('cat_ebook') : t('cat_gift');
  const recent = orders.filter((o) => o.status !== 'dibatalkan').slice(0, 5);
  // Pesanan yang sudah dibuat tapi belum dibayar ikut tampil & terhitung di keranjang
  const unpaid = orders.filter((o) => o.status === 'menunggu_ongkir' || o.status === 'menunggu_bayar');
  const badge = cartCount + unpaid.length;

  return (
    <>
      <PageHeader
        title={t('store_title')}
        back={false}
        right={
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`${t('cart')} (${badge})`}
            className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white"
          >
            <ShoppingCart aria-hidden size={22} />
            {badge > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-ink">
                {badge}
              </span>
            )}
          </button>
        }
      >
        <label className="flex h-12 items-center gap-2.5 rounded-2xl border border-ink-line bg-ink-2 px-4">
          <Search aria-hidden size={20} className="text-sub" />
          <span className="sr-only">{t('search')}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search_products')}
            className="flex-1 border-0 bg-transparent text-sm text-white outline-none placeholder:text-sub"
          />
        </label>
        <DarkSegmented<Cat>
          label={t('search')}
          value={cat}
          onChange={setCat}
          options={[
            { value: 'all', label: t('cat_all') },
            { value: 'ebook', label: t('cat_ebook') },
            { value: 'gift', label: t('cat_gift') },
          ]}
        />
      </PageHeader>
      <Page>
        <div className="flex items-center gap-3 rounded-[18px] bg-cream px-4 py-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink">
            <Download aria-hidden size={20} className="text-gold" />
          </span>
          <p className="m-0 text-[13px] leading-snug font-semibold text-[#3D2A06]">{t('store_info')}</p>
        </div>

        {recent.length > 0 && (
          <section>
            <SectionTitle>{pick(L.myOrders, lang)}</SectionTitle>
            <Card className="overflow-hidden">
              {recent.map((o) => (
                <Link
                  key={o.id}
                  to={`/store/pesanan/${o.id}`}
                  className="flex items-center gap-3 border-b border-line-soft px-4 py-3 text-ink no-underline last:border-b-0"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-extrabold">
                      {itemName(o.items[0], lang)}
                      {o.items.length > 1 ? ` +${o.items.length - 1}` : ''}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {o.code} · {rupiah(o.amount ?? o.subtotal)}
                    </span>
                    <span className="mt-1 block">
                      <StoreStatusChip status={o.status} lang={lang} />
                    </span>
                  </span>
                  <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
                </Link>
              ))}
            </Card>
          </section>
        )}

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="m-0 text-lg font-extrabold">{title}</h2>
            <span className="text-xs font-semibold text-muted">{t('n_products', { n: shown.length })}</span>
          </div>
          {loadErr && (
            <Card className="p-4">
              <p className="m-0 text-sm text-muted">{pick(L.loadErr, lang)}</p>
              <button type="button" onClick={load} className="mt-2 h-10 cursor-pointer rounded-xl border border-ink bg-white px-4 text-sm font-bold">
                {pick(L.retry, lang)}
              </button>
            </Card>
          )}
          {!products && !loadErr && <p className="m-0 p-4 text-center text-sm text-muted">…</p>}
          {products && products.length === 0 && (
            <Card className="p-4">
              <p className="m-0 text-sm text-muted">{pick(L.emptyAdmin, lang)}</p>
              <Link to="/admin?tab=store" className="mt-2 inline-block text-sm font-bold text-pine">
                {pick(L.manage, lang)}
              </Link>
            </Card>
          )}
          {products && products.length > 0 && shown.length === 0 && <p className="text-sm text-muted">{t('no_results')}</p>}
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
            {shown.map((p) => {
              const inCart = (cart[p.id] ?? 0) > 0;
              const soldOut = p.stock !== null && p.stock <= 0;
              const ebookInCart = p.category === 'ebook' && inCart;
              return (
                <li key={p.id} className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-white">
                  <div className="relative">
                    <ProductThumb p={p} />
                    <span className="absolute top-2 left-2 rounded-md bg-white px-[7px] py-0.5 text-[9px] font-extrabold">
                      {p.category === 'ebook' ? 'E-BOOK' : lang === 'en' ? 'SOUVENIR' : 'OLEH-OLEH'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 px-3 pt-2.5 pb-3">
                    <span className="text-[13px] leading-snug font-bold">{productName(p, lang)}</span>
                    <span className="text-[11px] text-muted">{productMeta(p, lang)}</span>
                    <span className="mt-0.5 text-sm font-extrabold text-gold-deep">{rupiah(p.price)}</span>
                    {p.stock !== null && p.stock > 0 && p.stock <= 10 && (
                      <span className="text-[10px] font-bold text-[#B3261E]">{pick(L.stockLeft, lang).replace('{n}', String(p.stock))}</span>
                    )}
                    <button
                      type="button"
                      disabled={soldOut || ebookInCart}
                      onClick={() => {
                        addToCart(p.id);
                        trackEvent('add_to_cart', { product: p.id });
                      }}
                      className="mt-auto h-10 cursor-pointer rounded-xl border-0 bg-ink text-[13px] font-bold text-white disabled:cursor-default disabled:bg-line disabled:text-muted"
                    >
                      {soldOut ? pick(L.soldOut, lang) : ebookInCart ? pick(L.inCart, lang) : t('add_cart')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {cartCount === 0 && unpaid.length > 0 && (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="sticky bottom-[calc(96px+env(safe-area-inset-bottom))] z-20 flex h-13 min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink shadow-lg"
          >
            <ShoppingCart aria-hidden size={18} /> {pick(L.unpaidBanner, lang).replace('{n}', String(unpaid.length))} · {pick(L.payNow, lang)}
          </button>
        )}

        {cartCount > 0 && (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="sticky bottom-[calc(96px+env(safe-area-inset-bottom))] z-20 flex h-13 min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink shadow-lg"
          >
            <ShoppingCart aria-hidden size={18} /> {t('checkout', { n: cartCount })}
          </button>
        )}

        <a
          href={waLink("Assalamu'alaikum, saya mau tanya produk Store Haramain Life.")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-white text-[13px] font-bold text-ink no-underline"
        >
          {pick(L.help, lang)}
        </a>
      </Page>
      {cartOpen && <CartSheet products={products ?? []} unpaid={unpaid} onClose={() => setCartOpen(false)} />}
    </>
  );
}

function CartSheet({ products, unpaid, onClose }: { products: StoreProduct[]; unpaid: StoreOrder[]; onClose: () => void }) {
  const { lang } = useI18n();
  const { profile } = useAuth();
  const { cart, setCartQty, clearCart } = useAppState();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postal, setPostal] = useState('');
  const [note, setNote] = useState('');
  const [bank, setBank] = useState<BankKey>('bsi');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ p: products.find((x) => x.id === id), qty }))
        .filter((l): l is { p: StoreProduct; qty: number } => !!l.p),
    [cart, products],
  );
  const subtotal = lines.reduce((s, l) => s + l.p.price * (l.p.category === 'ebook' ? 1 : l.qty), 0);
  const physical = lines.some((l) => l.p.category === 'gift');
  const hasEbook = lines.some((l) => l.p.category === 'ebook');
  const phoneValid = phoneOk(phone);
  const addrValid = !physical || (address.trim().length >= 10 && city.trim().length >= 3 && province.trim().length >= 3 && /^\d{5}$/.test(postal));
  const canSubmit = lines.length > 0 && phoneValid && name.trim().length >= 2 && addrValid && !busy;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [busy, onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setErr(null);
    try {
      const o = await createStoreOrder({
        items: lines.map((l) => ({ id: l.p.id, qty: l.p.category === 'ebook' ? 1 : l.qty })),
        name: name.trim(),
        phone,
        address: physical ? address : undefined,
        city: physical ? city : undefined,
        province: physical ? province : undefined,
        postal: physical ? postal : undefined,
        note,
        bank,
      });
      trackEvent('store_order', { code: o.code, subtotal: o.subtotal });
      clearCart();
      navigate(`/store/pesanan/${o.id}`);
    } catch (x) {
      setErr((x as Error).message);
      setBusy(false);
    }
  };

  const input = 'h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] outline-none focus:border-ink';
  const label = 'flex flex-col gap-1.5 text-[13px] font-bold';
  return (
    <div role="dialog" aria-modal="true" aria-label={pick(L.cartTitle, lang)} className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label={pick(L.close, lang)} onClick={() => !busy && onClose()} className="absolute inset-0 cursor-default border-0 bg-black/60" />
      <form
        onSubmit={submit}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-[480px] flex-col gap-3.5 overflow-y-auto rounded-t-[26px] bg-sand px-5 [&>*]:shrink-0 pt-5 pb-[calc(20px+env(safe-area-inset-bottom))] sm:rounded-[26px]"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 text-xl font-extrabold">{pick(L.cartTitle, lang)}</p>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={pick(L.close, lang)}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-white"
          >
            <X aria-hidden size={18} />
          </button>
        </div>

        {unpaid.length > 0 && (
          <>
            <p className="m-0 text-[15px] font-extrabold">{pick(L.unpaid, lang)}</p>
            <Card className="overflow-hidden">
              {unpaid.map((o) => (
                <div key={o.id} className="flex items-center gap-3 border-b border-line-soft p-3 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-[13px] font-bold">
                      {o.items.map((i) => `${itemName(i, lang)}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ')}
                    </p>
                    <p className="m-0 text-[11px] text-muted">
                      {o.code} · {o.amount !== null ? rupiah(o.amount) : rupiah(o.subtotal)}
                    </p>
                    <span className="mt-1 block">
                      <StoreStatusChip status={o.status} lang={lang} />
                    </span>
                  </div>
                  <Link
                    to={`/store/pesanan/${o.id}`}
                    className="flex h-9 shrink-0 items-center rounded-xl bg-ink px-3 text-xs font-bold text-white no-underline"
                  >
                    {pick(o.status === 'menunggu_bayar' ? L.payNow : L.seeOrder, lang)}
                  </Link>
                </div>
              ))}
            </Card>
            {lines.length > 0 && <p className="m-0 mt-1 text-[15px] font-extrabold">{pick(L.newItems, lang)}</p>}
          </>
        )}

        {lines.length === 0 ? (
          unpaid.length === 0 && <p className="m-0 py-6 text-center text-sm text-muted">{pick(L.cartEmpty, lang)}</p>
        ) : (
          <>
            <Card className="overflow-hidden">
              {lines.map(({ p, qty }) => (
                <div key={p.id} className="flex items-center gap-3 border-b border-line-soft p-3 last:border-b-0">
                  <div className="size-14 shrink-0 overflow-hidden rounded-xl">
                    <ProductThumb p={p} className="h-14" iconSize={24} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-[13px] font-bold">{productName(p, lang)}</p>
                    <p className="m-0 text-xs font-extrabold text-gold-deep">{rupiah(p.price)}</p>
                  </div>
                  {p.category === 'gift' ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="-1"
                        onClick={() => setCartQty(p.id, qty - 1)}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white"
                      >
                        {qty <= 1 ? <Trash2 aria-hidden size={14} /> : <Minus aria-hidden size={14} />}
                      </button>
                      <span className="w-6 text-center text-sm font-extrabold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        aria-label="+1"
                        disabled={p.stock !== null && qty >= p.stock}
                        onClick={() => setCartQty(p.id, qty + 1)}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white disabled:opacity-40"
                      >
                        <Plus aria-hidden size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={pick(L.remove, lang)}
                      onClick={() => setCartQty(p.id, 0)}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white"
                    >
                      <Trash2 aria-hidden size={14} />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex justify-between bg-white px-3 py-3 text-sm">
                <span className="font-bold">{pick(L.subtotal, lang)}</span>
                <span className="font-extrabold">{rupiah(subtotal)}</span>
              </div>
            </Card>
            {physical && <p className="m-0 rounded-xl bg-[#FFF1D6] px-3 py-2 text-xs text-[#5C3D00]">{pick(L.shipNote, lang)}</p>}
            {hasEbook && <p className="m-0 rounded-xl bg-mint px-3 py-2 text-xs text-pine">{pick(L.ebookNote, lang)}</p>}

            <p className="m-0 mt-1 text-[15px] font-extrabold">{pick(L.buyer, lang)}</p>
            <label className={label}>
              {pick(L.name, lang)}
              <input className={input} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" />
            </label>
            <label className={label}>
              {pick(L.phone, lang)}
              <input
                className={`${input} ${phone && !phoneValid ? 'border-[#B3261E]' : ''}`}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                autoComplete="tel"
                placeholder="0812 3456 7890"
                required
              />
              {phone && !phoneValid && <span className="text-[11px] font-semibold text-[#B3261E]">{pick(L.phoneBad, lang)}</span>}
            </label>
            {physical && (
              <>
                <label className={label}>
                  {pick(L.address, lang)}
                  <textarea
                    className="min-h-20 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] outline-none focus:border-ink"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    minLength={10}
                    maxLength={500}
                    autoComplete="street-address"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className={label}>
                    {pick(L.city, lang)}
                    <input className={input} value={city} onChange={(e) => setCity(e.target.value)} required minLength={3} maxLength={80} autoComplete="address-level2" />
                  </label>
                  <label className={label}>
                    {pick(L.province, lang)}
                    <input className={input} value={province} onChange={(e) => setProvince(e.target.value)} required minLength={3} maxLength={80} autoComplete="address-level1" />
                  </label>
                </div>
                <label className={label}>
                  {pick(L.postal, lang)}
                  <input
                    className={input}
                    value={postal}
                    onChange={(e) => setPostal(e.target.value.replace(/\D/g, '').slice(0, 5))}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    required
                    pattern="\d{5}"
                  />
                </label>
              </>
            )}
            <label className={label}>
              {pick(L.note, lang)}
              <input className={input} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
            </label>

            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-1.5 p-0 text-[13px] font-bold">{pick(L.bank, lang)}</legend>
              {(Object.keys(BANKS) as BankKey[]).map((k) => (
                <label
                  key={k}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 ${bank === k ? 'border-ink bg-white' : 'border-line bg-white/60'}`}
                >
                  <input type="radio" name="bank" value={k} checked={bank === k} onChange={() => setBank(k)} className="size-4 accent-[#13261D]" />
                  <span className="text-[13px] font-bold">{BANKS[k].name}</span>
                </label>
              ))}
            </fieldset>

            {err && <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">{err}</p>}

            <button
              type="submit"
              disabled={!canSubmit}
              className="flex h-13 min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink disabled:opacity-50"
            >
              {busy && <Loader2 aria-hidden size={18} className="animate-spin" />}
              {pick(busy ? L.sending : L.submit, lang)}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
