import { CreditCard, ExternalLink, QrCode, Radio, ShieldCheck, Signal, Smartphone, Wifi, Zap, type LucideIcon } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { Card, Page, SectionTitle } from '../components/ui';
import { trackEvent } from '../lib/analytics';

const PORTAL = 'https://pulsa.haramainlife.com/';

const highlights: { Icon: LucideIcon; title: TKey; sub: TKey }[] = [
  { Icon: Zap, title: 'rm_h1', sub: 'rm_h1_d' },
  { Icon: Signal, title: 'rm_h2', sub: 'rm_h2_d' },
  { Icon: ShieldCheck, title: 'rm_h3', sub: 'rm_h3_d' },
  { Icon: CreditCard, title: 'rm_h4', sub: 'rm_h4_d' },
];

const services: { Icon: LucideIcon; title: TKey; desc: TKey }[] = [
  { Icon: QrCode, title: 'rm_f1', desc: 'rm_f1_d' },
  { Icon: Radio, title: 'rm_f2', desc: 'rm_f2_d' },
  { Icon: Smartphone, title: 'rm_f3', desc: 'rm_f3_d' },
  { Icon: CreditCard, title: 'rm_f4', desc: 'rm_f4_d' },
];

const OPERATORS = {
  saudi: ['STC (Sawa)', 'Mobily', 'Zain KSA', 'Salam Mobile'],
  indonesia: ['Telkomsel', 'Indosat Ooredoo', 'XL Axiata', 'Tri', 'Smartfren'],
};

export default function RoamingPage() {
  const { t } = useI18n();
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
          <a
            href={PORTAL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('open_roaming_portal')}
            className="mt-1 flex h-12 items-center justify-center gap-2 rounded-2xl bg-gold text-sm font-extrabold text-ink"
          >
            {t('rm_cta')} <ExternalLink aria-hidden size={16} />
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

        <section>
          <SectionTitle>{t('rm_services')}</SectionTitle>
          <Card className="px-4 py-1">
            {services.map(({ Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3 border-b border-line-soft py-3 last:border-b-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint">
                  <Icon aria-hidden size={18} className="text-pine" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{t(title)}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">{t(desc)}</span>
                </span>
              </div>
            ))}
          </Card>
        </section>

        <section>
          <SectionTitle>{t('rm_operators')}</SectionTitle>
          {(['saudi', 'indonesia'] as const).map((k) => (
            <div key={k} className="mb-3">
              <p className="m-0 mb-1.5 px-1 text-xs font-bold text-muted">{t(k === 'saudi' ? 'rm_op_saudi' : 'rm_op_id')}</p>
              <div className="flex flex-wrap gap-1.5">
                {OPERATORS[k].map((op) => (
                  <span key={op} className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold">
                    {op}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>

        <p className="m-0 px-1 text-[11px] leading-snug text-muted">{t('rm_note')}</p>
      </Page>
    </>
  );
}
