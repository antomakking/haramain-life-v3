/**
 * Rincian pesanan roaming: instruksi bayar QRIS / transfer (nominal + kode unik), unggah bukti,
 * dan linimasa status sampai paket aktif. Status diperbarui otomatis tiap 20 detik.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Check, Copy, Download, FileText, Loader2, MessageCircle, Upload, XCircle } from 'lucide-react';
import { useI18n, pick } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { Card, Page, SectionTitle } from '../components/ui';
import { trackEvent } from '../lib/analytics';
import { BANKS, QRIS, cancelOrder, fetchOrder, payDeadline, payMethodName, proofFromAdmin, proofUrl, receiptUrl, rupiah, uploadProof, waLink, type RoamingOrder } from '../lib/roaming';
import { StatusChip } from './RoamingPage';
import { RoamingActivationGuide } from '../components/RoamingActivationGuide';

const L = {
  title: { id: 'Pesanan Roaming', en: 'Roaming order' },
  notFound: { id: 'Pesanan tidak ditemukan.', en: 'Order not found.' },
  back: { id: 'Kembali ke Paket Roaming', en: 'Back to Roaming' },
  pay: { id: 'Transfer tepat sejumlah', en: 'Transfer exactly' },
  payQris: { id: 'Bayar tepat sejumlah', en: 'Pay exactly' },
  qrisHow: {
    id: 'Pindai QRIS ini dengan aplikasi bank atau e-wallet, lalu isi nominal tepat seperti di atas.',
    en: 'Scan this QRIS with any banking or e-wallet app, then enter the exact amount above.',
  },
  qrisPhone: {
    id: 'Membuka dari HP yang sama? Simpan gambar QRIS, lalu pilih dari galeri di aplikasi pembayaran.',
    en: 'On the same phone? Save the QRIS image, then pick it from your gallery in the payment app.',
  },
  qrisSave: { id: 'Simpan gambar QRIS', en: 'Save QRIS image' },
  qrisAlt: { id: 'Kode QRIS HARAMAIN CELLULER', en: 'QRIS code for HARAMAIN CELLULER' },
  uniq: { id: 'Termasuk kode unik {c} agar pembayaran mudah dikenali.', en: 'Includes unique code {c} so your payment is easy to match.' },
  to: { id: 'Ke rekening', en: 'To account' },
  owner: { id: 'a.n.', en: 'name:' },
  copy: { id: 'Salin', en: 'Copy' },
  copied: { id: 'Tersalin', en: 'Copied' },
  upload: { id: 'Unggah bukti pembayaran', en: 'Upload payment receipt' },
  reupload: { id: 'Ganti bukti pembayaran', en: 'Replace receipt' },
  uploading: { id: 'Mengunggah…', en: 'Uploading…' },
  uploadHelp: { id: 'Foto/tangkapan layar atau PDF, maks. 5 MB.', en: 'Photo/screenshot or PDF, max 5 MB.' },
  viewProof: { id: 'Lihat bukti', en: 'View receipt' },
  proofByAdmin: { id: 'diunggah admin', en: 'uploaded by admin' },
  cancel: { id: 'Batalkan pesanan', en: 'Cancel order' },
  cancelAsk: { id: 'Batalkan pesanan ini?', en: 'Cancel this order?' },
  detail: { id: 'Rincian', en: 'Details' },
  pkg: { id: 'Paket', en: 'Package' },
  number: { id: 'Nomor HP', en: 'Phone' },
  active: { id: 'Tanggal aktif', en: 'Activation date' },
  name: { id: 'Nama', en: 'Name' },
  price: { id: 'Harga paket', en: 'Package price' },
  agent: { id: 'Kode agen', en: 'Agent code' },
  progress: { id: 'Status pesanan', en: 'Order status' },
  t1: { id: 'Pesanan dibuat', en: 'Order placed' },
  t2: { id: 'Bukti pembayaran dikirim', en: 'Receipt sent' },
  t3: { id: 'Pembayaran diverifikasi', en: 'Payment verified' },
  t4: { id: 'Paket aktif di nomor Anda', en: 'Package active on your number' },
  cancelled: { id: 'Pesanan dibatalkan', en: 'Order cancelled' },
  adminNote: { id: 'Catatan admin', en: 'Admin note' },
  receipt: { id: 'Lihat struk pembelian', en: 'View purchase receipt' },
  activeMsg: {
    id: 'Paket sudah aktif. Ikuti panduan aktivasi di bawah setibanya di Arab Saudi.',
    en: 'Your package is active. Follow the activation guide below when you arrive in Saudi Arabia.',
  },
  waiting: { id: 'Admin sedang memeriksa bukti pembayaran Anda. Status akan berubah otomatis.', en: 'An admin is checking your receipt. The status updates automatically.' },
  processing: { id: 'Pembayaran diterima. Paket sedang disiapkan untuk tanggal aktif Anda.', en: 'Payment received. Your package is being prepared for your activation date.' },
  help: { id: 'Tanya admin via WhatsApp', en: 'Ask an admin on WhatsApp' },
  deadline: {
    id: 'Kirim bukti bayar sebelum {t}. Lewat dari itu, pesanan batal otomatis.',
    en: 'Send your payment receipt before {t}. After that, the order is cancelled automatically.',
  },
  notifyAdmin: { id: 'Kabari admin lewat WhatsApp', en: 'Tell the admin on WhatsApp' },
  notifyHint: {
    id: 'Agar lebih cepat diperiksa, kabari admin bahwa Anda sudah membayar.',
    en: 'To speed up the check, let the admin know you have paid.',
  },
};

const fmt = (iso: string | null, lang: 'id' | 'en', withTime = true) =>
  iso
    ? new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
      }).format(new Date(withTime ? iso : `${iso}T00:00:00`))
    : '';

function CopyBtn({ text, lang }: { text: string; lang: 'id' | 'en' }) {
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
      className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-ink"
    >
      {ok ? <Check aria-hidden size={14} className="text-pine" /> : <Copy aria-hidden size={14} />} {pick(ok ? L.copied : L.copy, lang)}
    </button>
  );
}

export default function RoamingOrderPage() {
  return <OrderView />;
}

function OrderView() {
  const { id = '' } = useParams();
  const { lang } = useI18n();
  const [order, setOrder] = useState<RoamingOrder | null | undefined>(undefined);
  const [busy, setBusy] = useState<'upload' | 'cancel' | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => {
    fetchOrder(id)
      .then(setOrder)
      .catch(() => setOrder((o) => o ?? null));
  }, [id]);

  useEffect(() => {
    refresh();
    const t = window.setInterval(() => document.visibilityState === 'visible' && refresh(), 20_000);
    return () => window.clearInterval(t);
  }, [refresh]);

  const onFile = async (f: File | undefined) => {
    if (!f || !order) return;
    setBusy('upload');
    setErr(null);
    try {
      setOrder(await uploadProof(order, f));
      trackEvent('roaming_proof', { code: order.code });
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onCancel = async () => {
    if (!order || !window.confirm(pick(L.cancelAsk, lang))) return;
    setBusy('cancel');
    setErr(null);
    try {
      setOrder(await cancelOrder(order.id));
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const openProof = async () => {
    if (!order?.proof_path) return;
    try {
      window.open(await proofUrl(order.proof_path), '_blank', 'noopener');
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
            <Link to="/roaming" className="mt-2 inline-block text-sm font-bold text-pine">
              {pick(L.back, lang)}
            </Link>
          </Card>
        </Page>
      </>
    );

  const isQris = order.bank === 'qris';
  const bank = order.bank === 'qris' ? null : BANKS[order.bank];
  const canPay = order.status === 'menunggu_bayar' || order.status === 'menunggu_verifikasi';
  const steps = [
    { label: L.t1, at: order.created_at, done: true },
    { label: L.t2, at: order.paid_at, done: !!order.paid_at || ['diproses', 'aktif'].includes(order.status) },
    { label: L.t3, at: order.verified_at, done: ['diproses', 'aktif'].includes(order.status) },
    { label: L.t4, at: order.activated_at, done: order.status === 'aktif' },
  ];

  return (
    <>
      <PageHeader title={pick(L.title, lang)} subtitle={order.code} />
      <Page>
        <Card className="flex flex-col gap-1 p-4">
          <StatusChip status={order.status} lang={lang} />
          <p className="m-0 mt-1 text-lg font-extrabold">
            {order.operator} {order.quota} · {order.days} {lang === 'id' ? 'hari' : 'days'}
          </p>
          {order.status === 'aktif' && <p className="m-0 text-[13px] font-semibold text-pine">{pick(L.activeMsg, lang)}</p>}
          {receiptUrl(order) && (
            <a
              href={receiptUrl(order)!}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex h-11 items-center justify-center gap-2 rounded-2xl border border-gold bg-white text-[13px] font-bold text-ink no-underline"
            >
              <FileText aria-hidden size={16} /> {pick(L.receipt, lang)}
            </a>
          )}
          {order.status === 'menunggu_verifikasi' && (
            <>
              <p className="m-0 text-[13px] text-muted">{pick(L.waiting, lang)}</p>
              <p className="m-0 mt-1 text-[12px] text-muted">{pick(L.notifyHint, lang)}</p>
              <a
                href={waLink(
                  `Assalamu'alaikum, saya sudah membayar pesanan roaming ${order.code} (${order.operator} ${order.quota}) sebesar ${rupiah(order.amount)} lewat ${payMethodName(order.bank)}, dan buktinya sudah saya unggah di aplikasi Haramain Life. Mohon diperiksa.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('roaming_notify_admin', { code: order.code })}
                className="mt-2 flex h-11 items-center justify-center gap-2 rounded-2xl bg-pine text-[13px] font-extrabold text-white no-underline"
              >
                <MessageCircle aria-hidden size={16} /> {pick(L.notifyAdmin, lang)}
              </a>
            </>
          )}
          {order.status === 'diproses' && <p className="m-0 text-[13px] text-muted">{pick(L.processing, lang)}</p>}
          {order.admin_note && (
            <p className="m-0 mt-1 rounded-xl bg-[#FFF1D6] px-3 py-2 text-xs text-[#5C3D00]">
              <b>{pick(L.adminNote, lang)}:</b> {order.admin_note}
            </p>
          )}
        </Card>

        {canPay && (
          <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
            <p className="m-0 text-xs font-semibold text-sub">{pick(isQris ? L.payQris : L.pay, lang)}</p>
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 text-[28px] leading-none font-extrabold tracking-tight text-gold tabular-nums">{rupiah(order.amount)}</p>
              <CopyBtn text={String(order.amount)} lang={lang} />
            </div>
            <p className="m-0 text-[11px] text-sub">{pick(L.uniq, lang).replace('{c}', String(order.unique_code).padStart(3, '0'))}</p>
            {order.status === 'menunggu_bayar' && (
              <p className="m-0 rounded-xl bg-white/10 px-3 py-2 text-[12px] font-semibold">
                {pick(L.deadline, lang).replace('{t}', fmt(payDeadline(order).toISOString(), lang))}
              </p>
            )}
            {bank ? (
              <div className="rounded-2xl bg-white/10 p-3.5">
                <p className="m-0 text-[11px] text-sub">{pick(L.to, lang)}</p>
                <p className="m-0 text-sm font-bold">{bank.name}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="m-0 font-mono text-lg font-bold tracking-wide">{bank.acc}</p>
                  <CopyBtn text={bank.acc} lang={lang} />
                </div>
                <p className="m-0 text-xs text-sub">
                  {pick(L.owner, lang)} {bank.owner}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <p className="m-0 text-[13px] font-semibold">{pick(L.qrisHow, lang)}</p>
                <img
                  src={QRIS.image}
                  alt={pick(L.qrisAlt, lang)}
                  width={940}
                  height={1088}
                  className="mx-auto block h-auto w-full max-w-[340px] rounded-2xl bg-white"
                />
                <p className="m-0 text-center text-[11px] text-sub">
                  {QRIS.merchant} · NMID {QRIS.nmid}
                </p>
                <a
                  href={QRIS.image}
                  download="QRIS-Haramain-Celluler.jpg"
                  className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/30 text-[13px] font-bold text-white no-underline"
                >
                  <Download aria-hidden size={16} /> {pick(L.qrisSave, lang)}
                </a>
                <p className="m-0 text-center text-[11px] text-sub">{pick(L.qrisPhone, lang)}</p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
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

        {(order.status === 'diproses' || order.status === 'aktif') && <RoamingActivationGuide operator={order.operator} lang={lang} />}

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
          <SectionTitle>{pick(L.detail, lang)}</SectionTitle>
          <Card className="px-4 py-1 text-[13px]">
            {[
              [L.pkg, `${order.operator} ${order.quota} · ${order.days} ${lang === 'id' ? 'hari' : 'days'}`],
              [L.price, rupiah(order.price)],
              [L.name, order.customer_name],
              [L.number, `0${order.phone.slice(2)}`],
              [L.active, fmt(order.active_date, lang, false)],
              ...(order.agent_code ? [[L.agent, order.agent_code]] : []),
            ].map(([k, v]) => (
              <div key={pick(k as typeof L.pkg, lang)} className="flex justify-between gap-3 border-b border-line-soft py-2.5 last:border-b-0">
                <span className="text-muted">{pick(k as typeof L.pkg, lang)}</span>
                <span className="text-right font-bold">{v as string}</span>
              </div>
            ))}
          </Card>
          {order.proof_path && (
            <button type="button" onClick={openProof} className="mt-2 flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-1 text-xs font-bold text-pine">
              <FileText aria-hidden size={14} /> {pick(L.viewProof, lang)}
              {proofFromAdmin(order) && <span className="font-semibold text-muted">({pick(L.proofByAdmin, lang)})</span>}
            </button>
          )}
        </section>

        <a
          href={waLink(`Assalamu'alaikum, saya mau tanya pesanan roaming ${order.code} (${order.operator} ${order.quota}).`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-white text-[13px] font-bold text-ink no-underline"
        >
          <MessageCircle aria-hidden size={16} className="text-pine" /> {pick(L.help, lang)}
        </a>

        {order.status === 'menunggu_bayar' && (
          <button
            type="button"
            onClick={onCancel}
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
