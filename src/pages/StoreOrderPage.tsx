/**
 * Rincian pesanan Store: total (subtotal + ongkir + kode unik), pembayaran & unggah bukti,
 * unduh e-book setelah diverifikasi, lacak kiriman (kurir + resi), konfirmasi diterima.
 * Status diperbarui otomatis tiap 20 detik.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { Check, Copy, Download, FileText, Loader2, MessageCircle, PackageCheck, Truck, Upload, XCircle } from 'lucide-react';
import { useAuth } from '../state/Auth';
import { useI18n, pick } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { Card, Page, SectionTitle } from '../components/ui';
import { trackEvent } from '../lib/analytics';
import { BANKS, rupiah, waLink } from '../lib/roaming';
import {
  cancelStoreOrder,
  confirmReceived,
  ebookDownloadUrls,
  fetchStoreOrder,
  itemName,
  storeProofUrl,
  uploadStoreProof,
  type StoreOrder,
} from '../lib/store';
import { StoreStatusChip } from './StorePage';

const L = {
  title: { id: 'Pesanan Store', en: 'Store order' },
  notFound: { id: 'Pesanan tidak ditemukan.', en: 'Order not found.' },
  back: { id: 'Kembali ke Store', en: 'Back to Store' },
  pay: { id: 'Transfer tepat sejumlah', en: 'Transfer exactly' },
  uniq: { id: 'Termasuk kode unik {c} agar pembayaran mudah dikenali.', en: 'Includes unique code {c} so your payment is easy to match.' },
  to: { id: 'Ke rekening', en: 'To account' },
  owner: { id: 'a.n.', en: 'name:' },
  copy: { id: 'Salin', en: 'Copy' },
  copied: { id: 'Tersalin', en: 'Copied' },
  upload: { id: 'Unggah bukti transfer', en: 'Upload transfer receipt' },
  reupload: { id: 'Ganti bukti transfer', en: 'Replace receipt' },
  uploading: { id: 'Mengunggah…', en: 'Uploading…' },
  uploadHelp: { id: 'Foto/tangkapan layar atau PDF, maks. 5 MB.', en: 'Photo/screenshot or PDF, max 5 MB.' },
  viewProof: { id: 'Lihat bukti transfer', en: 'View receipt' },
  cancel: { id: 'Batalkan pesanan', en: 'Cancel order' },
  cancelAsk: { id: 'Batalkan pesanan ini?', en: 'Cancel this order?' },
  items: { id: 'Barang', en: 'Items' },
  subtotal: { id: 'Subtotal', en: 'Subtotal' },
  shipping: { id: 'Ongkir', en: 'Shipping' },
  shippingWait: { id: 'dihitung admin', en: 'being calculated' },
  ucode: { id: 'Kode unik', en: 'Unique code' },
  total: { id: 'Total bayar', en: 'Total' },
  shipTo: { id: 'Dikirim ke', en: 'Ship to' },
  note: { id: 'Catatan', en: 'Note' },
  progress: { id: 'Status pesanan', en: 'Order status' },
  t1: { id: 'Pesanan dibuat', en: 'Order placed' },
  t1b: { id: 'Ongkir ditetapkan', en: 'Shipping cost set' },
  t2: { id: 'Bukti transfer dikirim', en: 'Receipt sent' },
  t3: { id: 'Pembayaran diverifikasi', en: 'Payment verified' },
  t4: { id: 'Paket dikirim', en: 'Shipped' },
  t5: { id: 'Pesanan diterima', en: 'Received' },
  t5e: { id: 'E-book siap diunduh', en: 'E-book ready to download' },
  cancelled: { id: 'Pesanan dibatalkan', en: 'Order cancelled' },
  adminNote: { id: 'Catatan admin', en: 'Admin note' },
  waitShip: {
    id: 'Admin sedang menghitung ongkir ke alamat Anda. Total pembayaran akan muncul di sini (biasanya kurang dari 1×24 jam).',
    en: 'An admin is calculating shipping to your address. The total will appear here (usually within 24 hours).',
  },
  waiting: { id: 'Admin sedang memeriksa bukti transfer Anda. Status akan berubah otomatis.', en: 'An admin is checking your receipt. The status updates automatically.' },
  packing: { id: 'Pembayaran diterima. Pesanan sedang dikemas.', en: 'Payment received. Your order is being packed.' },
  shippedMsg: { id: 'Pesanan dalam perjalanan. Tekan tombol di bawah setelah barang Anda terima.', en: 'Your order is on its way. Tap the button below once it arrives.' },
  doneMsg: { id: 'Pesanan selesai. Terima kasih telah berbelanja di Haramain Life.', en: 'Order complete. Thank you for shopping with Haramain Life.' },
  ebooks: { id: 'E-book Anda', en: 'Your e-books' },
  download: { id: 'Unduh PDF', en: 'Download PDF' },
  dlErr: { id: 'Tautan unduhan belum tersedia. Hubungi admin.', en: 'Download link not available yet. Contact an admin.' },
  tracking: { id: 'Lacak kiriman', en: 'Track shipment' },
  courier: { id: 'Kurir', en: 'Courier' },
  resi: { id: 'No. resi', en: 'Tracking no.' },
  received: { id: 'Pesanan sudah saya terima', en: 'I have received my order' },
  receivedAsk: { id: 'Konfirmasi pesanan sudah diterima dengan baik?', en: 'Confirm the order arrived in good condition?' },
  help: { id: 'Tanya admin via WhatsApp', en: 'Ask an admin on WhatsApp' },
};

const fmt = (iso: string | null, lang: 'id' | 'en') =>
  iso
    ? new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso))
    : '';

function CopyBtn({ text, lang, dark }: { text: string; lang: 'id' | 'en'; dark?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard?.writeText(text).then(() => {
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        })
      }
      className={`flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold ${dark ? 'border-white/20 bg-white/10 text-white' : 'border-line bg-white text-ink'}`}
    >
      {ok ? <Check aria-hidden size={14} className="text-pine" /> : <Copy aria-hidden size={14} />} {pick(ok ? L.copied : L.copy, lang)}
    </button>
  );
}

export default function StoreOrderPage() {
  const { adminCan, loading } = useAuth();
  const isAdmin = adminCan('store');
  if (loading) return <PageHeader title="…" />;
  // Sementara hanya admin (fitur belum dirilis untuk umum)
  if (!isAdmin) return <Navigate to="/store" replace />;
  return <OrderView />;
}

function OrderView() {
  const { id = '' } = useParams();
  const { lang } = useI18n();
  const [order, setOrder] = useState<StoreOrder | null | undefined>(undefined);
  const [busy, setBusy] = useState<'upload' | 'cancel' | 'received' | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [links, setLinks] = useState<Record<string, string> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => {
    fetchStoreOrder(id)
      .then(setOrder)
      .catch(() => setOrder((o) => o ?? null));
  }, [id]);

  useEffect(() => {
    refresh();
    const t = window.setInterval(() => document.visibilityState === 'visible' && refresh(), 20_000);
    return () => window.clearInterval(t);
  }, [refresh]);

  const verified = !!order && ['diproses', 'dikirim', 'selesai'].includes(order.status);
  const ebookIds = order?.items.filter((i) => i.category === 'ebook').map((i) => i.product_id) ?? [];
  const ebookKey = verified ? ebookIds.join(',') : '';
  useEffect(() => {
    if (!ebookKey) return;
    ebookDownloadUrls(ebookKey.split(','))
      .then(setLinks)
      .catch(() => setLinks({}));
  }, [ebookKey]);

  const run = async (kind: 'cancel' | 'received', fn: () => Promise<StoreOrder>) => {
    setBusy(kind);
    setErr(null);
    try {
      setOrder(await fn());
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const onFile = async (f: File | undefined) => {
    if (!f || !order) return;
    setBusy('upload');
    setErr(null);
    try {
      setOrder(await uploadStoreProof(order, f));
      trackEvent('store_proof', { code: order.code });
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const openProof = async () => {
    if (!order?.proof_path) return;
    try {
      window.open(await storeProofUrl(order.proof_path), '_blank', 'noopener');
    } catch (x) {
      setErr((x as Error).message);
    }
  };

  if (order === undefined)
    return (
      <>
        <PageHeader title={pick(L.title, lang)} />
        <Page>
          <p className="m-0 p-6 text-center text-sm text-muted">…</p>
        </Page>
      </>
    );
  if (order === null)
    return (
      <>
        <PageHeader title={pick(L.title, lang)} />
        <Page>
          <Card className="p-4">
            <p className="m-0 text-sm">{pick(L.notFound, lang)}</p>
            <Link to="/store" className="mt-2 inline-block text-sm font-bold text-pine">
              {pick(L.back, lang)}
            </Link>
          </Card>
        </Page>
      </>
    );

  const bank = BANKS[order.bank];
  const canPay = order.amount !== null && (order.status === 'menunggu_bayar' || order.status === 'menunggu_verifikasi');
  const paidish = ['menunggu_verifikasi', 'diproses', 'dikirim', 'selesai'].includes(order.status);
  const steps = [
    { label: L.t1, at: order.created_at, done: true },
    ...(order.has_physical ? [{ label: L.t1b, at: order.shipping_set_at, done: order.shipping_set_at !== null }] : []),
    { label: L.t2, at: order.paid_at, done: !!order.paid_at || verified },
    { label: L.t3, at: order.verified_at, done: verified },
    ...(order.has_physical
      ? [
          { label: L.t4, at: order.shipped_at, done: ['dikirim', 'selesai'].includes(order.status) },
          { label: L.t5, at: order.completed_at, done: order.status === 'selesai' },
        ]
      : [{ label: L.t5e, at: order.verified_at, done: verified }]),
  ];
  const statusMsg =
    order.status === 'menunggu_ongkir'
      ? L.waitShip
      : order.status === 'menunggu_verifikasi'
        ? L.waiting
        : order.status === 'diproses' && order.has_physical
          ? L.packing
          : order.status === 'dikirim'
            ? L.shippedMsg
            : order.status === 'selesai' || (order.status === 'diproses' && !order.has_physical)
              ? L.doneMsg
              : null;

  return (
    <>
      <PageHeader title={pick(L.title, lang)} subtitle={order.code} />
      <Page>
        <Card className="flex flex-col gap-1 p-4">
          <StoreStatusChip status={order.status} lang={lang} />
          <p className="m-0 mt-1 text-lg font-extrabold">
            {itemName(order.items[0], lang)}
            {order.items.length > 1 ? ` +${order.items.length - 1}` : ''}
          </p>
          {statusMsg && <p className={`m-0 text-[13px] ${verified ? 'font-semibold text-pine' : 'text-muted'}`}>{pick(statusMsg, lang)}</p>}
          {order.admin_note && (
            <p className="m-0 mt-1 rounded-xl bg-[#FFF1D6] px-3 py-2 text-xs text-[#5C3D00]">
              <b>{pick(L.adminNote, lang)}:</b> {order.admin_note}
            </p>
          )}
        </Card>

        {canPay && (
          <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
            <p className="m-0 text-xs font-semibold text-sub">{pick(L.pay, lang)}</p>
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 text-[28px] leading-none font-extrabold tracking-tight text-gold tabular-nums">{rupiah(order.amount!)}</p>
              <CopyBtn text={String(order.amount)} lang={lang} dark />
            </div>
            <p className="m-0 text-[11px] text-sub">{pick(L.uniq, lang).replace('{c}', String(order.unique_code).padStart(3, '0'))}</p>
            <div className="rounded-2xl bg-white/10 p-3.5">
              <p className="m-0 text-[11px] text-sub">{pick(L.to, lang)}</p>
              <p className="m-0 text-sm font-bold">{bank.name}</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="m-0 font-mono text-lg font-bold tracking-wide">{bank.acc}</p>
                <CopyBtn text={bank.acc} lang={lang} dark />
              </div>
              <p className="m-0 text-xs text-sub">
                {pick(L.owner, lang)} {bank.owner}
              </p>
            </div>
            <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => fileRef.current?.click()}
              className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-sm font-extrabold text-ink disabled:opacity-60"
            >
              {busy === 'upload' ? <Loader2 aria-hidden size={18} className="animate-spin" /> : <Upload aria-hidden size={18} />}
              {pick(busy === 'upload' ? L.uploading : order.proof_path ? L.reupload : L.upload, lang)}
            </button>
            <p className="m-0 -mt-1 text-center text-[11px] text-sub">{pick(L.uploadHelp, lang)}</p>
          </section>
        )}

        {verified && ebookIds.length > 0 && (
          <section>
            <SectionTitle>{pick(L.ebooks, lang)}</SectionTitle>
            <Card className="overflow-hidden">
              {order.items
                .filter((i) => i.category === 'ebook')
                .map((i) => {
                  const href = links?.[i.product_id];
                  return (
                    <div key={i.product_id} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                      <span className="min-w-0 flex-1 text-[13px] font-bold">{itemName(i, lang)}</span>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackEvent('ebook_download', { product: i.product_id })}
                          className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-ink px-3 text-xs font-bold text-white no-underline"
                        >
                          <Download aria-hidden size={14} /> {pick(L.download, lang)}
                        </a>
                      ) : links ? (
                        <span className="text-[11px] text-muted">{pick(L.dlErr, lang)}</span>
                      ) : (
                        <Loader2 aria-hidden size={16} className="animate-spin text-muted" />
                      )}
                    </div>
                  );
                })}
            </Card>
          </section>
        )}

        {order.has_physical && order.tracking_no && (
          <section>
            <SectionTitle>{pick(L.tracking, lang)}</SectionTitle>
            <Card className="flex flex-col gap-2 p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint">
                  <Truck aria-hidden size={20} className="text-pine" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[11px] text-muted">
                    {pick(L.courier, lang)}: <b className="text-ink">{order.courier}</b>
                  </p>
                  <p className="m-0 font-mono text-[15px] font-bold break-all">{order.tracking_no}</p>
                </div>
                <CopyBtn text={order.tracking_no} lang={lang} />
              </div>
            </Card>
          </section>
        )}

        {order.status === 'dikirim' && (
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => window.confirm(pick(L.receivedAsk, lang)) && run('received', () => confirmReceived(order.id))}
            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-pine text-sm font-extrabold text-white disabled:opacity-60"
          >
            {busy === 'received' ? <Loader2 aria-hidden size={18} className="animate-spin" /> : <PackageCheck aria-hidden size={18} />}
            {pick(L.received, lang)}
          </button>
        )}

        {err && <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">{err}</p>}

        <section>
          <SectionTitle>{pick(L.progress, lang)}</SectionTitle>
          <Card className="px-4 py-3">
            {order.status === 'dibatalkan' ? (
              <p className="m-0 flex items-center gap-2 text-sm font-bold text-muted">
                <XCircle aria-hidden size={18} /> {pick(L.cancelled, lang)} · {fmt(order.cancelled_at, lang)}
              </p>
            ) : (
              <ol className="m-0 list-none p-0">
                {steps.map((s, i) => (
                  <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < steps.length - 1 && (
                      <span className={`absolute top-6 left-[11px] h-[calc(100%-20px)] w-0.5 ${steps[i + 1].done ? 'bg-pine' : 'bg-line'}`} />
                    )}
                    <span
                      className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full ${s.done ? 'bg-pine text-white' : 'border-2 border-line bg-white'}`}
                    >
                      {s.done && <Check aria-hidden size={14} strokeWidth={3} />}
                    </span>
                    <span>
                      <span className={`block text-[13px] font-bold ${s.done ? '' : 'text-muted'}`}>{pick(s.label, lang)}</span>
                      {s.done && s.at && <span className="block text-[11px] text-muted">{fmt(s.at, lang)}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </section>

        <section>
          <SectionTitle>{pick(L.items, lang)}</SectionTitle>
          <Card className="px-4 py-1 text-[13px]">
            {order.items.map((i) => (
              <div key={i.product_id} className="flex justify-between gap-3 border-b border-line-soft py-2.5">
                <span>
                  {itemName(i, lang)} <span className="text-muted">× {i.qty}</span>
                </span>
                <span className="shrink-0 font-bold">{rupiah(i.price * i.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 border-b border-line-soft py-2.5">
              <span className="text-muted">{pick(L.subtotal, lang)}</span>
              <span className="font-bold">{rupiah(order.subtotal)}</span>
            </div>
            {order.has_physical && (
              <div className="flex justify-between gap-3 border-b border-line-soft py-2.5">
                <span className="text-muted">{pick(L.shipping, lang)}</span>
                <span className="font-bold">{order.shipping_cost === null ? pick(L.shippingWait, lang) : rupiah(order.shipping_cost)}</span>
              </div>
            )}
            {order.amount !== null && (
              <>
                <div className="flex justify-between gap-3 border-b border-line-soft py-2.5">
                  <span className="text-muted">{pick(L.ucode, lang)}</span>
                  <span className="font-bold">{rupiah(order.unique_code)}</span>
                </div>
                <div className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="font-extrabold">{pick(L.total, lang)}</span>
                  <span className="font-extrabold">{rupiah(order.amount)}</span>
                </div>
              </>
            )}
          </Card>
          {order.has_physical && order.address && (
            <Card className="mt-2.5 p-4 text-[13px] leading-relaxed">
              <p className="m-0 text-[11px] font-bold text-muted">{pick(L.shipTo, lang)}</p>
              <p className="m-0 font-bold">
                {order.customer_name} · 0{order.phone.slice(2)}
              </p>
              <p className="m-0">
                {order.address}, {order.city}, {order.province} {order.postal_code}
              </p>
              {order.note && (
                <p className="m-0 mt-1 text-muted">
                  {pick(L.note, lang)}: {order.note}
                </p>
              )}
            </Card>
          )}
          {order.proof_path && paidish && (
            <button type="button" onClick={openProof} className="mt-2 flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-1 text-xs font-bold text-pine">
              <FileText aria-hidden size={14} /> {pick(L.viewProof, lang)}
            </button>
          )}
        </section>

        <a
          href={waLink(`Assalamu'alaikum, saya mau tanya pesanan Store ${order.code}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-white text-[13px] font-bold text-ink no-underline"
        >
          <MessageCircle aria-hidden size={16} className="text-pine" /> {pick(L.help, lang)}
        </a>

        {(order.status === 'menunggu_bayar' || order.status === 'menunggu_ongkir') && (
          <button
            type="button"
            onClick={() => window.confirm(pick(L.cancelAsk, lang)) && run('cancel', () => cancelStoreOrder(order.id))}
            disabled={busy !== null}
            className="h-11 cursor-pointer rounded-2xl border-0 bg-transparent text-[13px] font-bold text-[#9B1C14] disabled:opacity-50"
          >
            {busy === 'cancel' ? '…' : pick(L.cancel, lang)}
          </button>
        )}
      </Page>
    </>
  );
}
