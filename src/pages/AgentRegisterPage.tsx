/**
 * Halaman pendaftaran agen (/daftar-agen). Terbuka untuk semua orang; formulir perlu login.
 * Menjelaskan program keagenan, cara kerja, pembagian komisi, hak & kewajiban, dan pencairan dana.
 * Pendaftaran ditinjau admin di Dasbor Admin → Roaming → Agen & komisi (0018_pendaftaran_agen.sql).
 *
 * Angka program (komisi, jadwal & minimal pencairan) ada di konstanta PROGRAM di bawah,
 * supaya mudah diubah tanpa menyentuh teks.
 */
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  BadgeCheck,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gift,
  Link2,
  Loader2,
  MessageCircle,
  Share2,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useI18n, pick } from '../i18n';
import { useAuth } from '../state/Auth';
import { PageHeader } from '../components/PageHeader';
import { Card, Chips, Page, SectionTitle } from '../components/ui';
import {
  AGENT_BACKGROUNDS,
  DEFAULT_AGENT_COMMISSION,
  fetchMyAgent,
  fetchMyApplication,
  normalizeAgentCode,
  rupiah,
  submitAgentApplication,
  toIntlPhone,
  waLink,
  type AgentApplication,
  type AgentBackground,
  type MyAgent,
} from '../lib/roaming';

/** Angka program keagenan. Ubah di sini bila kebijakan berubah. */
const PROGRAM = {
  roamingCommission: DEFAULT_AGENT_COMMISSION,
  payoutMinimum: 50_000,
  payoutDays: '1–5',
};

type T = { id: string; en: string };
const L = {
  title: { id: 'Daftar Agen', en: 'Become an Agent' },
  sub: { id: 'Bagikan tautan, dapatkan komisi', en: 'Share a link, earn commission' },
  heroTitle: { id: 'Jadi Agen Haramain Life', en: 'Become a Haramain Life Agent' },
  heroDesc: {
    id: 'Bantu jamaah haji & umrah mendapatkan layanan Haramain Life lewat tautan pribadi Anda. Tanpa modal, tanpa stok, tanpa menerima uang pembeli.',
    en: 'Help Hajj & Umrah pilgrims get Haramain Life services through your personal link. No capital, no stock, no handling buyers’ money.',
  },
  heroCta: { id: 'Daftar sekarang', en: 'Apply now' },

  whatTitle: { id: 'Apa itu agen?', en: 'What is an agent?' },
  what: {
    id: 'Agen adalah mitra Haramain Life yang membagikan tautan agen pribadi kepada jamaah, keluarga, komunitas, atau pelanggan. Setiap transaksi yang terjadi lewat tautan itu otomatis tercatat atas nama agen, dan agen mendapat komisi. Pembeli membayar langsung ke Haramain Life, dan admin kami yang memproses pesanannya.',
    en: 'An agent is a Haramain Life partner who shares a personal agent link with pilgrims, family, communities or customers. Every purchase made through that link is automatically recorded under the agent’s name, and the agent earns a commission. Buyers pay Haramain Life directly, and our admins process the order.',
  },

  howTitle: { id: 'Cara kerja', en: 'How it works' },
  steps: [
    { id: 'Isi formulir pendaftaran di bawah dengan akun Haramain Life Anda.', en: 'Fill in the application form below with your Haramain Life account.' },
    { id: 'Admin meninjau pendaftaran. Setelah disetujui, Anda mendapat kode agen dan tautan pribadi, misalnya haramainlife.com/agen/KODE.', en: 'An admin reviews it. Once approved, you get an agent code and a personal link, e.g. haramainlife.com/agen/CODE.' },
    { id: 'Sebarkan tautan itu ke jamaah, grup WhatsApp, komunitas, atau pelanggan Anda.', en: 'Share the link with pilgrims, WhatsApp groups, communities or your customers.' },
    { id: 'Pembeli yang membuka tautan lalu memesan dan membayar akan tercatat atas nama Anda. Tautan diingat di perangkat pembeli selama 30 hari.', en: 'Buyers who open the link, then order and pay, are recorded under your name. The link is remembered on the buyer’s device for 30 days.' },
    { id: 'Setelah admin memverifikasi pembayaran, komisi tercatat dan bisa Anda pantau di Dasbor Agen.', en: 'Once an admin verifies the payment, the commission is recorded and visible in your Agent Dashboard.' },
    { id: 'Komisi dicairkan sesuai ketentuan pencairan dana.', en: 'Commission is paid out under the payout terms.' },
  ] as T[],

  commTitle: { id: 'Pembagian komisi', en: 'Commission' },
  roaming: { id: 'Paket roaming Haji & Umrah', en: 'Hajj & Umrah roaming packages' },
  perNumber: { id: 'per nomor', en: 'per number' },
  active: { id: 'Aktif', en: 'Active' },
  oleh: { id: 'Oleh-oleh', en: 'Souvenirs' },
  olehValue: { id: 'Komisi persentase', en: 'Percentage commission' },
  olehDesc: { id: 'dari nilai belanja, besarannya diumumkan saat peluncuran', en: 'of the order value, rate announced at launch' },
  soon: { id: 'Segera', en: 'Soon' },
  commNotes: [
    { id: 'Harga untuk pembeli sama persis dengan harga di aplikasi. Agen tidak menambah harga.', en: 'Buyers pay exactly the in-app price. Agents add nothing on top.' },
    { id: 'Komisi hanya dihitung untuk transaksi lewat tautan agen. Transaksi tanpa tautan agen tidak mendapat komisi.', en: 'Commission only counts for purchases through the agent link. Purchases without it earn no commission.' },
    { id: 'Komisi dihitung setelah pembayaran diverifikasi admin. Pesanan yang dibatalkan tidak dihitung.', en: 'Commission counts once an admin verifies payment. Cancelled orders are not counted.' },
  ] as T[],

  rightsTitle: { id: 'Hak agen', en: 'Agent rights' },
  rights: [
    { id: 'Mendapat kode dan tautan agen pribadi.', en: 'A personal agent code and link.' },
    { id: 'Mendapat komisi untuk setiap transaksi sah lewat tautan agen.', en: 'Commission on every valid purchase through the agent link.' },
    { id: 'Memantau transaksi dan komisi kapan saja di Dasbor Agen.', en: 'Track purchases and commission anytime in the Agent Dashboard.' },
    { id: 'Menerima pencairan komisi sesuai ketentuan.', en: 'Receive commission payouts under the terms.' },
    { id: 'Mendapat informasi produk dan harga terbaru dari admin.', en: 'Get up-to-date product and price information from admins.' },
    { id: 'Berhenti menjadi agen kapan saja dengan menghubungi admin. Komisi yang sudah terhitung tetap dibayarkan.', en: 'Stop being an agent anytime by contacting an admin. Commission already counted is still paid.' },
  ] as T[],
  dutiesTitle: { id: 'Kewajiban agen', en: 'Agent obligations' },
  duties: [
    { id: 'Mengisi data pendaftaran dengan benar dan menjaga nomor WhatsApp tetap aktif.', en: 'Provide accurate details and keep your WhatsApp number active.' },
    { id: 'Menyampaikan informasi produk dan harga sesuai yang tertera di aplikasi.', en: 'Share product and price information exactly as shown in the app.' },
    { id: 'Tidak menaikkan harga, tidak memungut biaya tambahan, dan tidak menerima pembayaran pembeli secara langsung. Pembayaran hanya lewat aplikasi.', en: 'Never raise prices, add fees, or take buyers’ payments directly. Payment is only through the app.' },
    { id: 'Tidak mengirim spam, tidak menyebarkan informasi yang menyesatkan, dan menjaga nama baik Haramain Life.', en: 'No spam, no misleading information, and protect Haramain Life’s good name.' },
    { id: 'Menjaga kerahasiaan data pribadi pembeli.', en: 'Keep buyers’ personal data confidential.' },
    { id: 'Tidak membuat transaksi fiktif atau curang. Transaksi seperti itu tidak dihitung dan keagenan dapat dinonaktifkan.', en: 'No fake or fraudulent purchases. These are not counted and the agency may be deactivated.' },
  ] as T[],

  payTitle: { id: 'Pencairan dana', en: 'Payouts' },
  pays: [
    { id: 'Komisi yang bisa dicairkan adalah komisi terverifikasi yang belum dibayar. Jumlahnya tampil di Dasbor Agen.', en: 'Payable commission is verified commission not yet paid. The amount is shown in your Agent Dashboard.' },
    { id: 'Komisi direkap dan dicairkan setiap tanggal {d} untuk transaksi bulan sebelumnya.', en: 'Commission is totalled and paid out on the {d} of each month for the previous month’s purchases.' },
    { id: 'Minimal pencairan {m}. Bila belum mencapai minimal, komisi digabung ke pencairan bulan berikutnya.', en: 'Minimum payout is {m}. Below that, commission rolls over to the next month.' },
    { id: 'Dana ditransfer ke rekening bank atau e-wallet atas nama agen. Admin mengonfirmasi tujuan transfer lewat WhatsApp sebelum mengirim.', en: 'Funds go to a bank account or e-wallet in the agent’s name. An admin confirms the destination on WhatsApp before sending.' },
    { id: 'Setelah dibayar, status komisi di Dasbor Agen berubah menjadi "Sudah dibayar".', en: 'Once paid, the commission shows as "Paid" in your Agent Dashboard.' },
  ] as T[],

  formTitle: { id: 'Formulir pendaftaran', en: 'Application form' },
  loginTitle: { id: 'Masuk untuk mendaftar', en: 'Sign in to apply' },
  loginDesc: { id: 'Pendaftaran memakai akun Haramain Life, supaya Dasbor Agen langsung terhubung setelah disetujui.', en: 'Applications use your Haramain Life account, so the Agent Dashboard is linked as soon as you are approved.' },
  login: { id: 'Masuk', en: 'Sign in' },
  register: { id: 'Belum punya akun? Daftar', en: 'No account yet? Sign up' },
  isAgent: { id: 'Anda sudah menjadi agen', en: 'You are already an agent' },
  isAgentDesc: { id: 'Kode agen Anda {c}. Pantau transaksi dan komisi di Dasbor Agen.', en: 'Your agent code is {c}. Track purchases and commission in the Agent Dashboard.' },
  openDash: { id: 'Buka Dasbor Agen', en: 'Open Agent Dashboard' },
  pending: { id: 'Pendaftaran sedang ditinjau', en: 'Your application is under review' },
  pendingDesc: { id: 'Dikirim {d}. Admin akan menghubungi Anda di WhatsApp {p}.', en: 'Sent {d}. An admin will contact you on WhatsApp at {p}.' },
  notify: { id: 'Kabari admin via WhatsApp', en: 'Tell an admin on WhatsApp' },
  rejected: { id: 'Pendaftaran sebelumnya belum disetujui', en: 'Your previous application was not approved' },
  rejectedNote: { id: 'Catatan admin: {n}', en: 'Admin note: {n}' },
  rejectedAgain: { id: 'Anda bisa memperbaiki data lalu mendaftar lagi.', en: 'You can update your details and apply again.' },
  name: { id: 'Nama lengkap', en: 'Full name' },
  phone: { id: 'Nomor WhatsApp', en: 'WhatsApp number' },
  city: { id: 'Kota domisili', en: 'City' },
  bg: { id: 'Latar belakang', en: 'Background' },
  plan: { id: 'Rencana promosi (opsional)', en: 'Promotion plan (optional)' },
  planPh: { id: 'Mis. grup WA jamaah umrah, komunitas pengajian', en: 'e.g. Umrah pilgrim WhatsApp group, study circle' },
  code: { id: 'Kode agen yang diinginkan (opsional)', en: 'Preferred agent code (optional)' },
  codePh: { id: 'Mis. BUDI01', en: 'e.g. BUDI01' },
  codeHelp: { id: '3–20 huruf atau angka. Admin bisa menyesuaikan bila sudah dipakai.', en: '3–20 letters or numbers. An admin may adjust it if taken.' },
  agree: {
    id: 'Saya sudah membaca dan menyetujui cara kerja, pembagian komisi, hak dan kewajiban agen, serta ketentuan pencairan dana di halaman ini.',
    en: 'I have read and agree to how it works, the commission, agent rights and obligations, and the payout terms on this page.',
  },
  submit: { id: 'Kirim pendaftaran', en: 'Submit application' },
  eName: { id: 'Isi nama lengkap.', en: 'Enter your full name.' },
  ePhone: { id: 'Nomor WhatsApp belum valid (awali 08 atau 628).', en: 'WhatsApp number is not valid (start with 08 or 628).' },
  eCity: { id: 'Isi kota domisili.', en: 'Enter your city.' },
  eCode: { id: 'Kode agen 3–20 huruf atau angka, tanpa spasi.', en: 'Agent code must be 3–20 letters or numbers, no spaces.' },
  eAgree: { id: 'Centang persetujuan terlebih dahulu.', en: 'Please tick the agreement first.' },
  sent: { id: 'Pendaftaran terkirim. Admin akan meninjaunya.', en: 'Application sent. An admin will review it.' },
  err: { id: 'Data belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Could not load data. Check your connection and try again.' },
  retry: { id: 'Coba lagi', en: 'Retry' },
  soonBadge: { id: 'Segera hadir', en: 'Coming soon' },
  soonDesc: {
    id: 'Program agen Haramain Life sedang kami siapkan. Ingin jadi agen saat program dibuka? Hubungi admin lewat WhatsApp.',
    en: 'We are preparing the Haramain Life agent program. Want to be an agent when it opens? Contact an admin on WhatsApp.',
  },
  soonHelp: { id: 'Hubungi admin via WhatsApp', en: 'Contact an admin on WhatsApp' },
  footer: {
    id: 'Ketentuan program dapat diperbarui. Perubahan akan diinformasikan kepada agen sebelum berlaku.',
    en: 'Program terms may be updated. Agents will be informed before changes take effect.',
  },
};

const inputCls = 'h-12 w-full rounded-xl border border-line bg-white px-3 text-[15px]';
const fmt = (iso: string, lang: 'id' | 'en') =>
  new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Makassar' }).format(new Date(iso));

function Bullets({ items, Icon, tone, lang }: { items: T[]; Icon: typeof CheckCircle2; tone: string; lang: 'id' | 'en' }) {
  return (
    <Card className="px-4 py-1">
      {items.map((it) => (
        <p key={it.id} className="m-0 flex items-start gap-2.5 border-b border-line-soft py-3 text-[13px] leading-relaxed last:border-b-0">
          <Icon aria-hidden size={17} className={`mt-0.5 shrink-0 ${tone}`} />
          <span>{pick(it, lang)}</span>
        </p>
      ))}
    </Card>
  );
}

function Field({ label, children, help }: { label: string; children: ReactNode; help?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-bold">{label}</span>
      {children}
      {help && <span className="text-[11px] text-muted">{help}</span>}
    </label>
  );
}

function ApplyForm({ onSent, lang }: { onSent: () => void; lang: 'id' | 'en' }) {
  const { profile } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [city, setCity] = useState(profile?.location ?? '');
  const [bg, setBg] = useState<AgentBackground>('jamaah');
  const [plan, setPlan] = useState('');
  const [code, setCode] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ph = toIntlPhone(phone);
    if (name.trim().length < 2) return setErr(pick(L.eName, lang));
    if (!ph) return setErr(pick(L.ePhone, lang));
    if (city.trim().length < 2) return setErr(pick(L.eCity, lang));
    if (code && !/^[A-Z0-9]{3,20}$/.test(code)) return setErr(pick(L.eCode, lang));
    if (!agree) return setErr(pick(L.eAgree, lang));
    setBusy(true);
    setErr(null);
    try {
      await submitAgentApplication({ name, phone: ph, city, background: bg, plan, wantedCode: code });
      onSent();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4">
      <form onSubmit={submit} className="flex flex-col gap-3.5">
        <Field label={pick(L.name, lang)}>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" className={inputCls} />
        </Field>
        <Field label={pick(L.phone, lang)}>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="08…" className={inputCls} />
        </Field>
        <Field label={pick(L.city, lang)}>
          <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} autoComplete="address-level2" className={inputCls} />
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-bold">{pick(L.bg, lang)}</span>
          <Chips<AgentBackground> label={pick(L.bg, lang)} value={bg} onChange={setBg} options={AGENT_BACKGROUNDS.map((b) => ({ value: b.value, label: pick(b, lang) }))} />
        </div>
        <Field label={pick(L.plan, lang)}>
          <textarea
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder={pick(L.planPh, lang)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[15px]"
          />
        </Field>
        <Field label={pick(L.code, lang)} help={pick(L.codeHelp, lang)}>
          <input
            value={code}
            onChange={(e) => setCode(normalizeAgentCode(e.target.value))}
            maxLength={20}
            placeholder={pick(L.codePh, lang)}
            className={`${inputCls} font-mono uppercase`}
          />
        </Field>
        <label className="flex items-start gap-2.5 rounded-xl bg-sand px-3 py-3 text-[12px] leading-relaxed">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>{pick(L.agree, lang)}</span>
        </label>
        {err && <p className="m-0 text-xs font-semibold text-[#9B1C14]">{err}</p>}
        <button
          type="submit"
          disabled={busy}
          className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink disabled:opacity-60"
        >
          {busy ? <Loader2 aria-hidden size={18} className="animate-spin" /> : <UserPlus aria-hidden size={18} />} {pick(L.submit, lang)}
        </button>
      </form>
    </Card>
  );
}

function ApplySection({ lang }: { lang: 'id' | 'en' }) {
  const { user, loading } = useAuth();
  const [agent, setAgent] = useState<MyAgent | null | undefined>(undefined);
  const [app, setApp] = useState<AgentApplication | null | undefined>(undefined);
  const [err, setErr] = useState(false);
  const [sent, setSent] = useState(false);

  const load = useCallback(() => {
    if (!user) return;
    setErr(false);
    Promise.all([fetchMyAgent(), fetchMyApplication()])
      .then(([a, p]) => {
        setAgent(a);
        setApp(p);
      })
      .catch(() => setErr(true));
  }, [user]);
  useEffect(load, [load]);

  if (loading || (user && agent === undefined && !err)) {
    return (
      <p className="m-0 flex items-center justify-center gap-2 p-6 text-sm text-muted">
        <Loader2 aria-hidden size={16} className="animate-spin" /> …
      </p>
    );
  }

  if (!user) {
    const next = encodeURIComponent('/daftar-agen');
    return (
      <Card className="flex flex-col items-center gap-2.5 px-5 py-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-ink">
          <UserPlus aria-hidden size={26} className="text-gold" />
        </span>
        <h3 className="m-0 text-base font-extrabold">{pick(L.loginTitle, lang)}</h3>
        <p className="m-0 max-w-[300px] text-[13px] leading-normal text-muted">{pick(L.loginDesc, lang)}</p>
        <Link to={`/masuk?next=${next}`} className="mt-1 flex h-12 w-full items-center justify-center rounded-2xl bg-gold text-[15px] font-extrabold text-ink no-underline">
          {pick(L.login, lang)}
        </Link>
        <Link to={`/masuk?tab=daftar&next=${next}`} className="flex min-h-10 items-center text-[13px] font-bold text-leaf">
          {pick(L.register, lang)}
        </Link>
      </Card>
    );
  }

  if (err) {
    return (
      <Card className="p-4">
        <p className="m-0 text-sm text-muted">{pick(L.err, lang)}</p>
        <button type="button" onClick={load} className="mt-2 h-10 cursor-pointer rounded-xl border border-ink bg-white px-4 text-sm font-bold">
          {pick(L.retry, lang)}
        </button>
      </Card>
    );
  }

  if (agent) {
    return (
      <Card className="flex flex-col gap-2 p-4">
        <p className="m-0 flex items-center gap-2 text-[15px] font-extrabold text-pine">
          <BadgeCheck aria-hidden size={20} /> {pick(L.isAgent, lang)}
        </p>
        <p className="m-0 text-[13px] text-muted">{pick(L.isAgentDesc, lang).replace('{c}', agent.code)}</p>
        <Link to="/dasbor-agen" className="mt-1 flex h-11 items-center justify-center gap-1.5 rounded-xl bg-ink text-[14px] font-extrabold text-white no-underline">
          {pick(L.openDash, lang)} <ChevronRight aria-hidden size={16} />
        </Link>
      </Card>
    );
  }

  if (app?.status === 'menunggu') {
    const msg =
      `Assalamu'alaikum, saya ${app.name} sudah mendaftar sebagai agen Haramain Life (${app.city}). ` + `Mohon ditinjau. Terima kasih.`;
    return (
      <Card className="flex flex-col gap-2 p-4">
        {sent && <p className="m-0 rounded-xl bg-mint px-3 py-2 text-xs font-bold text-pine">{pick(L.sent, lang)}</p>}
        <p className="m-0 flex items-center gap-2 text-[15px] font-extrabold">
          <Clock aria-hidden size={19} className="text-[#8A5A00]" /> {pick(L.pending, lang)}
        </p>
        <p className="m-0 text-[13px] text-muted">
          {pick(L.pendingDesc, lang)
            .replace('{d}', fmt(app.created_at, lang))
            .replace('{p}', `0${app.phone.slice(2)}`)}
        </p>
        <a
          href={waLink(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 flex h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold text-ink no-underline"
        >
          <MessageCircle aria-hidden size={16} /> {pick(L.notify, lang)}
        </a>
      </Card>
    );
  }

  return (
    <>
      {app?.status === 'ditolak' && (
        <Card className="flex flex-col gap-1 p-4">
          <p className="m-0 flex items-center gap-2 text-[14px] font-extrabold">
            <XCircle aria-hidden size={18} className="text-[#9B1C14]" /> {pick(L.rejected, lang)}
          </p>
          {app.admin_note && <p className="m-0 text-[13px] text-muted">{pick(L.rejectedNote, lang).replace('{n}', app.admin_note)}</p>}
          <p className="m-0 text-[12px] text-muted">{pick(L.rejectedAgain, lang)}</p>
        </Card>
      )}
      <ApplyForm
        lang={lang}
        onSent={() => {
          setSent(true);
          load();
        }}
      />
    </>
  );
}

function AgentProgram() {
  const { lang } = useI18n();
  const formRef = useRef<HTMLElement>(null);
  const fill = (s: string) => s.replace('{d}', PROGRAM.payoutDays).replace('{m}', rupiah(PROGRAM.payoutMinimum));

  return (
    <>
      <PageHeader title={pick(L.title, lang)} subtitle={pick(L.sub, lang)} />
      <Page>
        <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
            <Wallet aria-hidden size={24} className="text-ink" />
          </span>
          <h2 className="m-0 text-xl leading-snug font-extrabold">{pick(L.heroTitle, lang)}</h2>
          <p className="m-0 text-[13px] leading-relaxed text-sub">{pick(L.heroDesc, lang)}</p>
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="mt-1 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-sm font-extrabold text-ink"
          >
            <UserPlus aria-hidden size={18} /> {pick(L.heroCta, lang)}
          </button>
        </section>

        <section>
          <SectionTitle>{pick(L.whatTitle, lang)}</SectionTitle>
          <Card className="p-4">
            <p className="m-0 text-[13px] leading-relaxed">{pick(L.what, lang)}</p>
          </Card>
        </section>

        <section>
          <SectionTitle>{pick(L.howTitle, lang)}</SectionTitle>
          <Card className="px-4 py-1">
            {L.steps.map((s, i) => (
              <div key={s.id} className="flex items-start gap-3 border-b border-line-soft py-3 last:border-b-0">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-extrabold text-gold">{i + 1}</span>
                <span className="text-[13px] leading-relaxed">{pick(s, lang)}</span>
              </div>
            ))}
          </Card>
          <p className="m-0 mt-2 flex items-center gap-1.5 px-1 text-[11px] text-muted">
            <Link2 aria-hidden size={13} /> <Share2 aria-hidden size={13} /> <Banknote aria-hidden size={13} />
            {lang === 'id' ? 'Sebar tautan → pembeli bertransaksi → komisi tercatat' : 'Share the link → buyer purchases → commission recorded'}
          </p>
        </section>

        <section>
          <SectionTitle>{pick(L.commTitle, lang)}</SectionTitle>
          <div className="grid grid-cols-2 gap-2.5">
            <Card className="flex flex-col gap-1 p-4">
              <span className="flex items-center justify-between">
                <Smartphone aria-hidden size={20} className="text-pine" />
                <span className="rounded-lg bg-mint px-2 py-0.5 text-[10px] font-extrabold text-pine">{pick(L.active, lang)}</span>
              </span>
              <span className="mt-1 text-[12px] font-bold text-muted">{pick(L.roaming, lang)}</span>
              <span className="text-[19px] leading-tight font-extrabold tabular-nums">{rupiah(PROGRAM.roamingCommission)}</span>
              <span className="text-[11px] text-muted">{pick(L.perNumber, lang)}</span>
            </Card>
            <Card className="flex flex-col gap-1 p-4">
              <span className="flex items-center justify-between">
                <Gift aria-hidden size={20} className="text-[#8A5A00]" />
                <span className="rounded-lg bg-[#FFF1D6] px-2 py-0.5 text-[10px] font-extrabold text-[#8A5A00]">{pick(L.soon, lang)}</span>
              </span>
              <span className="mt-1 text-[12px] font-bold text-muted">{pick(L.oleh, lang)}</span>
              <span className="text-[16px] leading-tight font-extrabold">{pick(L.olehValue, lang)}</span>
              <span className="text-[11px] text-muted">{pick(L.olehDesc, lang)}</span>
            </Card>
          </div>
          <div className="mt-2.5">
            <Bullets items={L.commNotes} Icon={CheckCircle2} tone="text-pine" lang={lang} />
          </div>
        </section>

        <section>
          <SectionTitle>{pick(L.rightsTitle, lang)}</SectionTitle>
          <Bullets items={L.rights} Icon={BadgeCheck} tone="text-pine" lang={lang} />
        </section>

        <section>
          <SectionTitle>{pick(L.dutiesTitle, lang)}</SectionTitle>
          <Bullets items={L.duties} Icon={ShieldCheck} tone="text-[#8A5A00]" lang={lang} />
        </section>

        <section>
          <SectionTitle>{pick(L.payTitle, lang)}</SectionTitle>
          <Bullets items={L.pays.map((p) => ({ id: fill(p.id), en: fill(p.en) }))} Icon={Banknote} tone="text-pine" lang={lang} />
        </section>

        <section ref={formRef} className="scroll-mt-4">
          <SectionTitle>{pick(L.formTitle, lang)}</SectionTitle>
          <div className="flex flex-col gap-2.5">
            <ApplySection lang={lang} />
          </div>
        </section>

        <p className="m-0 px-1 pb-2 text-[11px] leading-snug text-muted">{pick(L.footer, lang)}</p>
      </Page>
    </>
  );
}

/** Tampilan sementara untuk non-admin selama program agen belum dibuka untuk umum. */
function ComingSoon({ lang }: { lang: 'id' | 'en' }) {
  return (
    <>
      <PageHeader title={pick(L.title, lang)} subtitle={pick(L.sub, lang)} />
      <Page>
        <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
              <Wallet aria-hidden size={24} className="text-ink" />
            </span>
            <span className="rounded-lg border border-gold/60 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-gold">{pick(L.soonBadge, lang)}</span>
          </div>
          <h2 className="m-0 text-xl leading-snug font-extrabold">{pick(L.heroTitle, lang)}</h2>
          <p className="m-0 text-[13px] leading-relaxed text-sub">{pick(L.soonDesc, lang)}</p>
          <a
            href={waLink("Assalamu'alaikum, saya tertarik menjadi agen Haramain Life.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex h-12 items-center justify-center gap-2 rounded-2xl bg-gold text-sm font-extrabold text-ink no-underline"
          >
            <MessageCircle aria-hidden size={18} /> {pick(L.soonHelp, lang)}
          </a>
        </section>
      </Page>
    </>
  );
}

/** Program agen baru terbuka untuk admin Roaming; pengguna lain melihat "Segera hadir". */
export default function AgentRegisterPage() {
  const { lang } = useI18n();
  const { adminCan, loading } = useAuth();
  if (loading) return <PageHeader title={pick(L.title, lang)} subtitle={pick(L.sub, lang)} />;
  return adminCan('roaming') ? <AgentProgram /> : <ComingSoon lang={lang} />;
}
