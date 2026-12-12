/**
 * Paket Roaming: katalog paket, pemesanan di dalam aplikasi (transfer + verifikasi admin),
 * dan daftar "Pesanan saya". Rincian & pembayaran di /roaming/pesanan/:id.
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Signal,
  Smartphone,
  Upload,
  Wifi,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useI18n, pick, type TKey } from '../i18n';
import { useAuth } from '../state/Auth';
import { PageHeader } from '../components/PageHeader';
import { Card, Chips, Page, SectionTitle } from '../components/ui';
import { trackEvent } from '../lib/analytics';
import {
  OPERATORS,
  PAY_METHODS,
  STATUS_LABEL,
  agentCodeOk,
  checkAgentCode,
  createOrder,
  fetchMyOrders,
  forgetAgentCode,
  fetchPackages,
  isoDate,
  normalizeAgentCode,
  payMethodName,
  rememberAgentCode,
  rupiah,
  savedAgent,
  waLink,
  type Operator,
  type PayMethod,
  type RoamingOrder,
  type RoamingPackage,
} from '../lib/roaming';

const highlights: { Icon: LucideIcon; title: TKey; sub: TKey }[] = [
  { Icon: Zap, title: 'rm_h1', sub: 'rm_h1_d' },
  { Icon: Signal, title: 'rm_h2', sub: 'rm_h2_d' },
  { Icon: ShieldCheck, title: 'rm_h3', sub: 'rm_h3_d' },
  { Icon: CreditCard, title: 'rm_h4', sub: 'rm_h4_d' },
];

const L = {
  myOrders: { id: 'Pesanan saya', en: 'My orders' },
  packages: { id: 'Pilih paket', en: 'Choose a package' },
  all: { id: 'Semua', en: 'All' },
  best: { id: 'TERLARIS', en: 'BEST VALUE' },
  perDay: { id: '≈ {x}/hari', en: '≈ {x}/day' },
  order: { id: 'Pesan', en: 'Order' },
  days: { id: '{n} hari', en: '{n} days' },
  steps: { id: 'Cara pesan', en: 'How it works' },
  s1: { id: 'Pilih paket sesuai operator & lama perjalanan.', en: 'Pick a package for your operator and trip length.' },
  s2: { id: 'Isi nama, nomor HP yang dibawa ke Tanah Suci, dan tanggal aktif.', en: 'Enter your name, the phone number you are taking, and the activation date.' },
  s3: { id: 'Bayar lewat QRIS sesuai nominal (termasuk 3 digit kode unik), lalu unggah bukti.', en: 'Pay by QRIS for the exact amount (including the 3-digit unique code), then upload the receipt.' },
  s4: { id: 'Admin memverifikasi & mengaktifkan paket. Status terlihat di aplikasi.', en: 'An admin verifies and activates the package. Track the status in the app.' },
  formTitle: { id: 'Data pesanan', en: 'Order details' },
  name: { id: 'Nama pemesan', en: 'Your name' },
  phone: { id: 'Nomor HP yang akan diisi paket', en: 'Phone number to activate' },
  phoneHelp: { id: 'Nomor Indonesia aktif, mis. 0812 3456 7890', en: 'Active Indonesian number, e.g. 0812 3456 7890' },
  phoneBad: { id: 'Nomor belum valid (awali 08 atau 628, 10–14 digit).', en: 'Invalid number (start with 08 or 628, 10–14 digits).' },
  date: { id: 'Tanggal paket aktif (berangkat)', en: 'Activation (departure) date' },
  bank: { id: 'Cara bayar', en: 'Payment method' },
  qrisHint: { id: 'Scan dari GoPay, OVO, DANA, ShopeePay, LinkAja atau m-banking', en: 'Scan with GoPay, OVO, DANA, ShopeePay, LinkAja or any banking app' },
  agent: { id: 'Kode agen (opsional)', en: 'Agent code (optional)' },
  agentHelp: { id: 'Isi bila Anda memesan lewat agen Haramain Life. Harga tetap sama.', en: 'Fill in if you order through a Haramain Life agent. The price stays the same.' },
  agentChecking: { id: 'Memeriksa kode…', en: 'Checking code…' },
  agentOk: { id: 'Agen: {n}', en: 'Agent: {n}' },
  agentBad: { id: 'Kode agen tidak dikenal. Periksa lagi atau kosongkan.', en: 'Unknown agent code. Check it or leave it empty.' },
  agentLinked: { id: 'Dipesan lewat agen', en: 'Ordered through agent' },
  submit: { id: 'Buat pesanan', en: 'Place order' },
  sending: { id: 'Membuat pesanan…', en: 'Placing order…' },
  close: { id: 'Tutup', en: 'Close' },
  help: { id: 'Tanya admin via WhatsApp', en: 'Ask an admin on WhatsApp' },
  soon: { id: 'SEGERA RILIS', en: 'COMING SOON' },
  soonTitle: { id: 'Pemesanan roaming di aplikasi segera dibuka', en: 'In-app roaming orders are coming soon' },
  soonDesc: {
    id: 'Sebentar lagi Anda bisa memilih paket, membayar, dan memantau paket roaming sampai aktif langsung di Haramain Life. Sementara itu, tanyakan paket ke admin lewat WhatsApp.',
    en: 'Soon you will be able to pick a package, pay and track your roaming package until it is active, right in Haramain Life. Meanwhile, ask an admin on WhatsApp.',
  },
  loadErr: { id: 'Daftar paket belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Packages could not be loaded. Check your connection and try again.' },
  retry: { id: 'Coba lagi', en: 'Retry' },
};

const OP_STYLE: Record<Operator, string> = {
  Telkomsel: 'bg-[#FDE2E0] text-[#B3261E]',
  Indosat: 'bg-[#FFF1D6] text-[#8A5A00]',
  Tri: 'bg-[#F3E3F7] text-[#7B2A8C]',
  XL: 'bg-[#E3EEFF] text-[#1D4F91]',
  'by.U': 'bg-[#DDF4F0] text-[#0E6B5C]',
};

const phoneOk = (v: string) => {
  let d = v.replace(/\D/g, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  return /^628[1-9]\d{7,11}$/.test(d);
};

export function StatusChip({ status, lang }: { status: RoamingOrder['status']; lang: 'id' | 'en' }) {
  const s = STATUS_LABEL[status];
  return <span className={`inline-block self-start rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${s.tone}`}>{pick(s, lang)}</span>;
}

function OrderSheet({ pkg, onClose }: { pkg: RoamingPackage; onClose: () => void }) {
  const { lang } = useI18n();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [date, setDate] = useState(isoDate(1));
  const [bank, setBank] = useState<PayMethod>('qris');
  const [saved] = useState(savedAgent);
  const [agent, setAgent] = useState(saved.code);
  /** Kode dari tautan agen: dikunci, tidak bisa diubah pembeli. */
  const locked = saved.fromLink && saved.code !== '';
  /** Hasil cek kode agen: undefined = belum dicek/sedang dicek, null = tidak dikenal, string = nama agen. */
  const [agentName, setAgentName] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const phoneValid = phoneOk(phone);
  const agentBad = agent !== '' && (!agentCodeOk(agent) || agentName === null);

  useEffect(() => {
    setAgentName(undefined);
    if (!agentCodeOk(agent)) return;
    let stop = false;
    const t = setTimeout(() => {
      checkAgentCode(agent)
        .then((n) => {
          if (stop) return;
          setAgentName(n);
          // Agen dari tautan sudah tidak aktif: lepas kuncinya, pembeli memesan biasa.
          if (n === null && locked) {
            forgetAgentCode();
            setAgent('');
          }
        })
        .catch(() => !stop && setAgentName(undefined));
    }, 400);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [agent]);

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
    if (!phoneValid || name.trim().length < 2 || agentBad) return;
    setBusy(true);
    setErr(null);
    try {
      const o = await createOrder({ packageId: pkg.id, name: name.trim(), phone, activeDate: date, bank, agentCode: agent || undefined });
      if (!locked) rememberAgentCode(agent);
      trackEvent('roaming_order', { package: pkg.id, amount: o.amount, agent: agent ? 1 : 0 });
      navigate(`/roaming/pesanan/${o.id}`);
    } catch (x) {
      setErr((x as Error).message);
      setBusy(false);
    }
  };

  const input = 'h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] outline-none focus:border-ink';
  return (
    <div role="dialog" aria-modal="true" aria-label={pick(L.formTitle, lang)} className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label={pick(L.close, lang)} onClick={() => !busy && onClose()} className="absolute inset-0 cursor-default border-0 bg-black/60" />
      <form
        onSubmit={submit}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-[480px] flex-col gap-3.5 overflow-y-auto rounded-t-[26px] bg-sand px-5 pt-5 pb-[calc(20px+env(safe-area-inset-bottom))] sm:rounded-[26px]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${OP_STYLE[pkg.operator]}`}>{pkg.operator}</span>
            <p className="m-0 mt-1.5 text-xl font-extrabold">
              {pkg.quota} <span className="text-sm font-semibold text-muted">· {pick(L.days, lang).replace('{n}', String(pkg.days))}</span>
            </p>
            <p className="m-0 text-lg font-extrabold text-[#8A5A00]">{rupiah(pkg.price)}</p>
          </div>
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

        <label className="flex flex-col gap-1.5 text-[13px] font-bold">
          {pick(L.name, lang)}
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-bold">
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
          <span className={`text-[11px] font-semibold ${phone && !phoneValid ? 'text-[#B3261E]' : 'text-muted'}`}>
            {pick(phone && !phoneValid ? L.phoneBad : L.phoneHelp, lang)}
          </span>
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-bold">
          {pick(L.date, lang)}
          <input className={input} type="date" value={date} min={isoDate(0)} max={isoDate(180)} onChange={(e) => setDate(e.target.value)} required />
        </label>

        {locked ? (
          <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3">
            <CheckCircle2 aria-hidden size={18} className="shrink-0 text-pine" />
            <span className="flex min-w-0 flex-col">
              <span className="text-[11px] font-semibold text-muted">{pick(L.agentLinked, lang)}</span>
              <span className="text-[13px] font-bold">
                {agentName ?? '…'} <span className="font-mono text-muted">· {agent}</span>
              </span>
            </span>
          </div>
        ) : (
        <label className="flex flex-col gap-1.5 text-[13px] font-bold">
          {pick(L.agent, lang)}
          <input
            className={`${input} font-mono uppercase tracking-wide ${agentBad ? 'border-[#B3261E]' : ''}`}
            value={agent}
            onChange={(e) => setAgent(normalizeAgentCode(e.target.value))}
            placeholder="KODE"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
          />
          <span
            className={`text-[11px] font-semibold ${agentBad ? 'text-[#B3261E]' : agent && agentName ? 'text-pine' : 'text-muted'}`}
            aria-live="polite"
          >
            {agent === ''
              ? pick(L.agentHelp, lang)
              : agentBad
                ? pick(L.agentBad, lang)
                : agentName
                  ? `✓ ${pick(L.agentOk, lang).replace('{n}', agentName)}`
                  : pick(L.agentChecking, lang)}
          </span>
        </label>
        )}

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1.5 p-0 text-[13px] font-bold">{pick(L.bank, lang)}</legend>
          {PAY_METHODS.map((k) => (
            <label
              key={k}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 ${bank === k ? 'border-ink bg-white' : 'border-line bg-white/60'}`}
            >
              <input type="radio" name="bank" value={k} checked={bank === k} onChange={() => setBank(k)} className="size-4 accent-[#13261D]" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[13px] font-bold">{k === 'qris' ? 'QRIS' : payMethodName(k)}</span>
                {k === 'qris' && <span className="text-[11px] font-semibold text-muted">{pick(L.qrisHint, lang)}</span>}
              </span>
            </label>
          ))}
        </fieldset>

        {err && <p className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">{err}</p>}

        <button
          type="submit"
          disabled={busy || !phoneValid || name.trim().length < 2 || agentBad}
          className="flex h-13 min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink disabled:opacity-50"
        >
          {busy && <Loader2 aria-hidden size={18} className="animate-spin" />}
          {pick(busy ? L.sending : L.submit, lang)}
        </button>
      </form>
    </div>
  );
}

/** Tampilan sementara untuk non-admin selama fitur pemesanan belum dirilis. */
function ComingSoon() {
  const { t, lang } = useI18n();
  return (
    <>
      <PageHeader title={t('roaming_title')} subtitle={t('roaming_sub')} />
      <Page>
        <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
              <Wifi aria-hidden size={26} className="text-ink" />
            </span>
            <span className="rounded-lg border border-gold/60 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-gold">{pick(L.soon, lang)}</span>
          </div>
          <h2 className="m-0 text-xl leading-snug font-extrabold">{pick(L.soonTitle, lang)}</h2>
          <p className="m-0 text-[13px] leading-relaxed text-sub">{pick(L.soonDesc, lang)}</p>
          <a
            href={waLink("Assalamu'alaikum, saya mau tanya paket roaming Haramain Connect (dari aplikasi Haramain Life).")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex h-12 items-center justify-center gap-2 rounded-2xl bg-gold text-sm font-extrabold text-ink no-underline"
          >
            <MessageCircle aria-hidden size={18} /> {pick(L.help, lang)}
          </a>
        </section>
        <div className="grid grid-cols-2 gap-2.5">
          {highlights.map(({ Icon, title, sub }) => (
            <Card key={title} className="p-3.5">
              <Icon aria-hidden size={20} className="text-pine" />
              <p className="m-0 mt-1.5 text-[13px] font-extrabold">{t(title)}</p>
              <p className="m-0 mt-0.5 text-[11px] text-muted">{t(sub)}</p>
            </Card>
          ))}
        </div>
        <Link to="/panduan/paket-roaming-umroh" className="px-1 text-[13px] font-bold text-leaf">
          Panduan aktivasi roaming per operator
        </Link>
      </Page>
    </>
  );
}

export default function RoamingPage() {
  const { adminCan, loading } = useAuth();
  const [params] = useSearchParams();
  const { code: pathCode } = useParams();
  const navigate = useNavigate();
  // Tautan agen: /agen/KODE atau /roaming?agen=KODE → kode dikunci di perangkat ini (30 hari),
  // sehingga pesanan roaming dari perangkat ini otomatis tercatat ke agen tersebut.
  useEffect(() => {
    const code = normalizeAgentCode(pathCode ?? params.get('agen') ?? '');
    if (agentCodeOk(code)) rememberAgentCode(code, true);
    if (pathCode !== undefined) navigate('/roaming', { replace: true });
  }, [params, pathCode, navigate]);
  const isAdmin = adminCan('roaming');
  if (loading) return <PageHeader title="…" />;
  return isAdmin ? <RoamingShop /> : <ComingSoon />;
}

function RoamingShop() {
  const { t, lang } = useI18n();
  const [packages, setPackages] = useState<RoamingPackage[] | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [orders, setOrders] = useState<RoamingOrder[]>([]);
  const [op, setOp] = useState<Operator | 'all'>('all');
  const [chosen, setChosen] = useState<RoamingPackage | null>(null);

  const load = () => {
    setLoadErr(false);
    fetchPackages()
      .then(setPackages)
      .catch(() => setLoadErr(true));
    fetchMyOrders()
      .then(setOrders)
      .catch(() => {});
  };
  useEffect(load, []);

  const list = useMemo(
    () => (packages ?? []).filter((p) => op === 'all' || p.operator === op).sort((a, b) => (op === 'all' ? a.sort - b.sort : a.price - b.price)),
    [packages, op],
  );
  const recent = orders.filter((o) => o.status !== 'dibatalkan').slice(0, 5);

  return (
    <>
      <PageHeader title={t('roaming_title')} subtitle={t('roaming_sub')} />
      <Page>
        <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
            <Wifi aria-hidden size={26} className="text-ink" />
          </span>
          <h2 className="m-0 text-xl leading-snug font-extrabold">{t('rm_hero')}</h2>
          <p className="m-0 text-[13px] leading-relaxed text-sub">{t('rm_hero_d')}</p>
          <a href="#paket" className="mt-1 flex h-12 items-center justify-center gap-2 rounded-2xl bg-gold text-sm font-extrabold text-ink no-underline">
            {t('rm_cta')} <ChevronRight aria-hidden size={18} />
          </a>
        </section>

        {recent.length > 0 && (
          <section>
            <SectionTitle>{pick(L.myOrders, lang)}</SectionTitle>
            <Card className="overflow-hidden">
              {recent.map((o) => (
                <Link
                  key={o.id}
                  to={`/roaming/pesanan/${o.id}`}
                  className="flex items-center gap-3 border-b border-line-soft px-4 py-3 text-ink no-underline last:border-b-0"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-extrabold">
                      {o.operator} {o.quota} · {pick(L.days, lang).replace('{n}', String(o.days))}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {o.code} · {rupiah(o.amount)}
                    </span>
                    <span className="mt-1 block">
                      <StatusChip status={o.status} lang={lang} />
                    </span>
                  </span>
                  <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
                </Link>
              ))}
            </Card>
          </section>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          {highlights.map(({ Icon, title, sub }) => (
            <Card key={title} className="p-3.5">
              <Icon aria-hidden size={20} className="text-pine" />
              <p className="m-0 mt-1.5 text-[13px] font-extrabold">{t(title)}</p>
              <p className="m-0 mt-0.5 text-[11px] text-muted">{t(sub)}</p>
            </Card>
          ))}
        </div>

        <section id="paket" className="scroll-mt-4">
          <SectionTitle right={packages ? <span className="text-[11px] font-semibold text-muted">{list.length} paket</span> : undefined}>
            {pick(L.packages, lang)}
          </SectionTitle>
          <div className="mb-3">
            <Chips<Operator | 'all'>
              label="Operator"
              value={op}
              onChange={setOp}
              options={[{ value: 'all', label: pick(L.all, lang) }, ...OPERATORS.map((o) => ({ value: o, label: o }))]}
            />
          </div>
          {loadErr && (
            <Card className="p-4">
              <p className="m-0 text-sm text-muted">{pick(L.loadErr, lang)}</p>
              <button type="button" onClick={load} className="mt-2 h-10 cursor-pointer rounded-xl border border-ink bg-white px-4 text-sm font-bold">
                {pick(L.retry, lang)}
              </button>
            </Card>
          )}
          {!packages && !loadErr && <p className="m-0 p-4 text-center text-sm text-muted">…</p>}
          <div className="grid grid-cols-2 gap-2.5">
            {list.map((p) => (
              <Card key={p.id} className="relative flex flex-col gap-1 p-3.5">
                {p.best_value && (
                  <span className="absolute -top-2 right-3 rounded-md bg-gold px-1.5 py-0.5 text-[9px] font-extrabold text-ink">{pick(L.best, lang)}</span>
                )}
                <span className={`self-start rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${OP_STYLE[p.operator]}`}>{p.operator}</span>
                <span className="mt-1 text-xl leading-none font-extrabold">{p.quota}</span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-muted">
                  <CalendarDays aria-hidden size={12} /> {pick(L.days, lang).replace('{n}', String(p.days))}
                </span>
                <span className="mt-1 text-[15px] font-extrabold text-[#8A5A00]">{rupiah(p.price)}</span>
                <span className="text-[10px] text-muted">{pick(L.perDay, lang).replace('{x}', rupiah(Math.round(p.price / p.days)))}</span>
                <button
                  type="button"
                  onClick={() => {
                    setChosen(p);
                    trackEvent('roaming_choose', { package: p.id });
                  }}
                  className="mt-2 h-10 cursor-pointer rounded-xl border-0 bg-ink text-[13px] font-extrabold text-white"
                >
                  {pick(L.order, lang)}
                </button>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle>{pick(L.steps, lang)}</SectionTitle>
          <Card className="px-4 py-1">
            {[
              { Icon: Smartphone, text: L.s1 },
              { Icon: CheckCircle2, text: L.s2 },
              { Icon: Upload, text: L.s3 },
              { Icon: ShieldCheck, text: L.s4 },
            ].map(({ Icon, text }, i) => (
              <div key={i} className="flex items-start gap-3 border-b border-line-soft py-3 last:border-b-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint">
                  <Icon aria-hidden size={18} className="text-pine" />
                </span>
                <span className="text-[13px] leading-snug">
                  <b>{i + 1}.</b> {pick(text, lang)}
                </span>
              </div>
            ))}
          </Card>
        </section>

        <a
          href={waLink("Assalamu'alaikum, saya mau tanya paket roaming Haramain Connect (dari aplikasi Haramain Life).")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-white text-[13px] font-bold text-ink no-underline"
        >
          <MessageCircle aria-hidden size={16} className="text-pine" /> {pick(L.help, lang)}
        </a>

        <p className="m-0 px-1 text-[11px] leading-snug text-muted">{t('rm_note')}</p>
        <Link to="/panduan/paket-roaming-umroh" className="px-1 text-[13px] font-bold text-leaf">
          Panduan aktivasi roaming per operator
        </Link>
      </Page>
      {chosen && <OrderSheet pkg={chosen} onClose={() => setChosen(null)} />}
    </>
  );
}
