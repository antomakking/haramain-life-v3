/**
 * Dasbor Agen roaming (/dasbor-agen, wajib login).
 * Agen melihat tautan agennya, transaksi yang lewat tautan itu, dan komisinya.
 * Akun dihubungkan ke agen oleh admin di Dasbor Admin → Roaming → Agen & komisi.
 * Data pembeli diringkas (nama depan & 4 digit akhir nomor). Lihat 0017_dasbor_agen.sql.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Check, Copy, Loader2, RefreshCw, Share2, UserPlus, Wallet } from 'lucide-react';
import { useI18n, pick } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { AgentPayoutSections } from '../components/AgentPayoutSections';
import { Card, Chips, Page, SectionTitle } from '../components/ui';
import { STATUS_LABEL, agentLink, commissionRuleText, fetchMyAgent, fetchMyAgentOrders, rupiah, type AgentOrder, type MyAgent } from '../lib/roaming';

const L = {
  title: { id: 'Dasbor Agen', en: 'Agent Dashboard' },
  sub: { id: 'Transaksi & komisi roaming lewat tautan Anda', en: 'Roaming sales & commission through your link' },
  notAgent: { id: 'Akun ini belum terdaftar sebagai agen', en: 'This account is not registered as an agent' },
  notAgentDesc: {
    id: 'Daftar jadi agen Haramain Life: bagikan tautan pribadi Anda dan dapatkan komisi dari setiap transaksi lewat tautan itu.',
    en: 'Apply to become a Haramain Life agent: share your personal link and earn commission on every purchase made through it.',
  },
  apply: { id: 'Daftar jadi agen', en: 'Apply to be an agent' },
  inactive: { id: 'Agen nonaktif: tautan Anda sementara tidak mencatat komisi. Hubungi admin.', en: 'Agent inactive: your link is not recording commission for now. Contact an admin.' },
  link: { id: 'Tautan agen Anda', en: 'Your agent link' },
  linkHelp: {
    id: 'Bagikan tautan ini. Pembeli yang memesan lewat tautan ini tercatat atas nama Anda. Komisinya {c}, setelah pembayaran diverifikasi.',
    en: 'Share this link. Buyers who order through it are recorded under your name. Commission is {c}, once their payment is verified.',
  },
  copy: { id: 'Salin', en: 'Copy' },
  copied: { id: 'Tersalin', en: 'Copied' },
  share: { id: 'Bagikan', en: 'Share' },
  shareText: {
    id: 'Paket roaming Haji & Umrah, bayar mudah lewat QRIS dan diaktifkan oleh admin. Pesan di sini:',
    en: 'Hajj & Umrah roaming packages, easy QRIS payment, activated by our admin. Order here:',
  },
  unpaid: { id: 'Komisi belum dibayar', en: 'Unpaid commission' },
  deduction: {
    id: 'Potongan pencairan berikutnya',
    en: 'Deducted from your next payout',
  },
  deductionWhy: {
    id: 'Ada pesanan yang dibatalkan setelah komisinya dibayar. Jumlah ini dipotong dari komisi berikutnya.',
    en: 'An order was cancelled after its commission was paid. This amount comes off your next commission.',
  },
  numbers: { id: 'Nomor terverifikasi', en: 'Verified numbers' },
  total: { id: 'Total komisi', en: 'Total commission' },
  paid: { id: 'Sudah dibayar', en: 'Paid out' },
  waiting: { id: '{n} pesanan menunggu pembayaran/verifikasi (belum dihitung).', en: '{n} orders awaiting payment/verification (not counted yet).' },
  tx: { id: 'Transaksi lewat tautan Anda', en: 'Orders through your link' },
  all: { id: 'Semua', en: 'All' },
  counted: { id: 'Terhitung', en: 'Counted' },
  pending: { id: 'Menunggu', en: 'Pending' },
  none: { id: 'Belum ada transaksi pada filter ini.', en: 'No orders in this filter yet.' },
  cPaid: { id: 'Komisi dibayar {d}', en: 'Paid {d}' },
  cUnpaid: { id: 'Komisi belum dibayar', en: 'Not paid yet' },
  cPending: { id: 'Dihitung setelah verifikasi', en: 'Counted after verification' },
  cNone: { id: 'Tidak dihitung', en: 'Not counted' },
  note: {
    id: 'Komisi dihitung per nomor setelah admin memverifikasi pembayaran. Pesanan yang dibatalkan tidak dihitung. Pembayaran komisi dilakukan admin di luar aplikasi.',
    en: 'Commission is counted per number once an admin verifies payment. Cancelled orders are not counted. Commission is paid out by an admin outside the app.',
  },
  err: { id: 'Data belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Data could not be loaded. Check your connection and try again.' },
  retry: { id: 'Coba lagi', en: 'Retry' },
};

type Filter = 'semua' | 'terhitung' | 'menunggu';

const fmt = (iso: string, lang: 'id' | 'en') =>
  new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Makassar' }).format(new Date(iso));

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-3.5">
      <p className="m-0 text-[11px] font-semibold text-muted">{label}</p>
      <p className="m-0 mt-0.5 text-[17px] font-extrabold tabular-nums">{value}</p>
    </Card>
  );
}

function OrderRow({ o, lang }: { o: AgentOrder; lang: 'id' | 'en' }) {
  const c =
    o.status === 'dibatalkan'
      ? { text: pick(L.cNone, lang), tone: 'text-muted' }
      : !o.counted
        ? { text: pick(L.cPending, lang), tone: 'text-muted' }
        : o.commission_paid_at
          ? { text: pick(L.cPaid, lang).replace('{d}', fmt(o.commission_paid_at, lang)), tone: 'text-pine' }
          : { text: pick(L.cUnpaid, lang), tone: 'text-[#8A5A00]' };
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
      <span className="min-w-0">
        <span className="block text-[13px] font-extrabold">
          {o.operator} {o.quota} · {o.days} {lang === 'id' ? 'hari' : 'days'}
        </span>
        <span className="mt-0.5 block text-[11px] text-muted">
          {o.buyer} · ****{o.phone_tail} · {fmt(o.created_at, lang)}
        </span>
        <span className={`mt-1 inline-block rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${STATUS_LABEL[o.status].tone}`}>{pick(STATUS_LABEL[o.status], lang)}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className={`block text-[14px] font-extrabold tabular-nums ${o.counted ? '' : 'text-muted line-through'}`}>{rupiah(o.commission)}</span>
        <span className={`block text-[10px] font-semibold ${c.tone}`}>{c.text}</span>
      </span>
    </div>
  );
}

export default function AgentDashboardPage() {
  const { lang } = useI18n();
  const [agent, setAgent] = useState<MyAgent | null | undefined>(undefined);
  const [orders, setOrders] = useState<AgentOrder[]>([]);
  const [err, setErr] = useState(false);
  const [filter, setFilter] = useState<Filter>('semua');
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    setErr(false);
    fetchMyAgent()
      .then((a) => {
        setAgent(a);
        if (a) fetchMyAgentOrders().then(setOrders).catch(() => setErr(true));
      })
      .catch(() => setErr(true));
  }, []);
  useEffect(load, [load]);

  const header = <PageHeader title={pick(L.title, lang)} subtitle={pick(L.sub, lang)} />;

  if (err && agent === undefined) {
    return (
      <>
        {header}
        <Page>
          <Card className="p-4">
            <p className="m-0 text-sm text-muted">{pick(L.err, lang)}</p>
            <button type="button" onClick={load} className="mt-2 h-10 cursor-pointer rounded-xl border border-ink bg-white px-4 text-sm font-bold">
              {pick(L.retry, lang)}
            </button>
          </Card>
        </Page>
      </>
    );
  }

  if (agent === undefined) {
    return (
      <>
        {header}
        <Page>
          <p className="m-0 flex items-center justify-center gap-2 p-6 text-sm text-muted">
            <Loader2 aria-hidden size={16} className="animate-spin" /> …
          </p>
        </Page>
      </>
    );
  }

  if (agent === null) {
    return (
      <>
        {header}
        <Page>
          <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-5 text-white">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
              <Wallet aria-hidden size={24} className="text-ink" />
            </span>
            <h2 className="m-0 text-lg leading-snug font-extrabold">{pick(L.notAgent, lang)}</h2>
            <p className="m-0 text-[13px] leading-relaxed text-sub">{pick(L.notAgentDesc, lang)}</p>
            <Link to="/daftar-agen" className="mt-1 flex h-12 items-center justify-center gap-2 rounded-2xl bg-gold text-sm font-extrabold text-ink no-underline">
              <UserPlus aria-hidden size={18} /> {pick(L.apply, lang)}
            </Link>
          </section>
        </Page>
      </>
    );
  }

  const link = agentLink(agent.code);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt(pick(L.link, lang), link);
    }
  };
  const share = async () => {
    const text = pick(L.shareText, lang);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Haramain Life · Roaming', text, url: link });
        return;
      } catch {
        /* dibatalkan */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`, '_blank', 'noopener');
  };

  const list = orders.filter((o) => (filter === 'semua' ? true : filter === 'terhitung' ? o.counted : o.status === 'menunggu_bayar' || o.status === 'menunggu_verifikasi'));

  return (
    <>
      {header}
      <Page>
        <section className="flex flex-col gap-2 rounded-[22px] bg-ink p-5 text-white">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="m-0 text-[13px] font-bold text-sub">{agent.name}</p>
              <p className="m-0 font-mono text-[13px] font-extrabold tracking-wide text-gold">{agent.code}</p>
            </div>
            <button type="button" onClick={load} aria-label="Muat ulang" className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-ink-edge bg-transparent text-white">
              <RefreshCw aria-hidden size={15} />
            </button>
          </div>
          <p className="m-0 mt-1 text-[12px] font-semibold text-sub">{pick(agent.commission_unpaid < 0 ? L.deduction : L.unpaid, lang)}</p>
          <p className="m-0 text-[28px] leading-none font-extrabold tabular-nums">{rupiah(Math.abs(agent.commission_unpaid))}</p>
          {agent.commission_unpaid < 0 && <p className="m-0 text-[11px] text-sub">{pick(L.deductionWhy, lang)}</p>}
        </section>

        {!agent.active && <p className="m-0 rounded-xl bg-[#FFF1D6] px-3 py-2 text-xs font-semibold text-[#8A5A00]">{pick(L.inactive, lang)}</p>}

        <div className="grid grid-cols-3 gap-2">
          <Stat label={pick(L.numbers, lang)} value={String(agent.numbers_paid)} />
          <Stat label={pick(L.total, lang)} value={rupiah(agent.commission_total)} />
          <Stat label={pick(L.paid, lang)} value={rupiah(agent.commission_paid)} />
        </div>
        {agent.orders_waiting > 0 && <p className="m-0 px-1 text-[12px] text-muted">{pick(L.waiting, lang).replace('{n}', String(agent.orders_waiting))}</p>}

        <section>
          <SectionTitle>{pick(L.link, lang)}</SectionTitle>
          <Card className="flex flex-col gap-2.5 p-4">
            <p className="m-0 rounded-xl bg-sand px-3 py-2.5 font-mono text-[13px] font-bold break-all">{link}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={copy} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold">
                {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />} {pick(copied ? L.copied : L.copy, lang)}
              </button>
              <button type="button" onClick={share} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-gold text-[13px] font-extrabold text-ink">
                <Share2 aria-hidden size={16} /> {pick(L.share, lang)}
              </button>
            </div>
            <p className="m-0 text-[11px] leading-snug text-muted">{pick(L.linkHelp, lang).replace('{c}', commissionRuleText(lang))}</p>
          </Card>
        </section>

        <section>
          <SectionTitle right={<span className="text-[11px] font-semibold text-muted">{list.length}</span>}>{pick(L.tx, lang)}</SectionTitle>
          <div className="mb-3">
            <Chips<Filter>
              label={pick(L.tx, lang)}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'semua', label: pick(L.all, lang) },
                { value: 'terhitung', label: pick(L.counted, lang) },
                { value: 'menunggu', label: pick(L.pending, lang) },
              ]}
            />
          </div>
          {err && <p className="m-0 mb-2 text-xs font-semibold text-[#9B1C14]">{pick(L.err, lang)}</p>}
          <Card className="overflow-hidden">
            {list.length === 0 ? <p className="m-0 p-4 text-sm text-muted">{pick(L.none, lang)}</p> : list.map((o) => <OrderRow key={o.id} o={o} lang={lang} />)}
          </Card>
        </section>

        <AgentPayoutSections lang={lang} />

        <p className="m-0 px-1 text-[11px] leading-snug text-muted">{pick(L.note, lang)}</p>
      </Page>
    </>
  );
}
