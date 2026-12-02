import { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, Phone, Siren } from 'lucide-react';
import { pick, useI18n, type TKey } from '../i18n';
import { CONTACTS, PEDULI_WNI_URL, type Contact, type ContactGroup } from '../data/darurat';
import { PageHeader } from '../components/PageHeader';
import { Card, Page, SectionTitle } from '../components/ui';

const GROUPS: { id: ContactGroup; title: TKey }[] = [
  { id: 'saudi', title: 'em_saudi' },
  { id: 'pilgrim', title: 'em_pilgrim' },
  { id: 'ri', title: 'em_ri' },
];

function ContactRow({ c }: { c: Contact }) {
  const { t, lang } = useI18n();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard
      ?.writeText(c.display)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  };
  const btn = 'flex h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-bold';
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-12 min-w-12 shrink-0 items-center justify-center rounded-[14px] px-2 text-[15px] font-extrabold tabular-nums ${
            c.urgent ? 'bg-live text-white' : 'bg-mint text-pine'
          }`}
        >
          {c.display.length <= 4 ? c.display : <Phone aria-hidden size={22} />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[15px] leading-snug font-extrabold">{pick(c.name, lang)}</h3>
          <p className="m-0 mt-0.5 text-xs leading-snug text-muted">{pick(c.desc, lang)}</p>
          {c.display.length > 4 && <p className="m-0 mt-1 text-sm font-bold tabular-nums">{c.display}</p>}
        </div>
      </div>
      <div className="flex gap-2">
        <a href={`tel:${c.tel}`} className={`${btn} flex-1 bg-ink text-white`}>
          <Phone aria-hidden size={16} /> {t('em_call')} {c.display.length <= 4 && c.display}
        </a>
        {c.wa && (
          <a href={`https://wa.me/${c.tel.replace('+', '')}`} target="_blank" rel="noreferrer" className={`${btn} flex-1 bg-[#E7F5EC] text-[#1E7A45]`}>
            <MessageCircle aria-hidden size={16} /> {t('em_wa')}
          </a>
        )}
        <button
          type="button"
          onClick={copy}
          aria-label={`${t('em_copy')} ${c.display}`}
          className={`${btn} cursor-pointer border border-line bg-white text-ink`}
        >
          {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
          <span className="sr-only sm:not-sr-only">{copied ? t('em_copied') : t('em_copy')}</span>
        </button>
      </div>
    </Card>
  );
}

export default function EmergencyPage() {
  const { t } = useI18n();
  return (
    <div className="pb-6">
      <PageHeader title={t('em_title')} subtitle={t('em_sub')} />
      <Page>
        <a href="tel:911" className="flex items-center gap-3.5 rounded-[22px] bg-live p-4 text-white">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-white/15">
            <Siren aria-hidden size={28} />
          </span>
          <span className="min-w-0">
            <span className="block text-[17px] font-extrabold">{t('em_banner_t')}</span>
            <span className="block text-xs leading-snug text-white/85">{t('em_banner_d')}</span>
          </span>
        </a>

        {GROUPS.map((g) => (
          <section key={g.id}>
            <SectionTitle>{t(g.title)}</SectionTitle>
            <div className="flex flex-col gap-2.5">
              {CONTACTS.filter((c) => c.group === g.id).map((c) => (
                <ContactRow key={c.tel} c={c} />
              ))}
            </div>
          </section>
        ))}

        <Card className="p-4">
          <h2 className="m-0 text-[15px] font-extrabold">{t('em_tips_t')}</h2>
          <ol className="m-0 mt-2 flex list-decimal flex-col gap-1 pl-5 text-[13px]">
            {t('em_tips')
              .split('|')
              .map((x) => (
                <li key={x}>{x}</li>
              ))}
          </ol>
        </Card>

        <a href={PEDULI_WNI_URL} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-[20px] border border-line bg-white p-4">
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-extrabold">{t('em_report')}</span>
            <span className="block text-xs leading-snug text-muted">{t('em_report_d')}</span>
          </span>
          <ExternalLink aria-hidden size={18} className="shrink-0 text-pine" />
        </a>

        <p className="m-0 text-center text-[11px] text-muted">{t('em_updated')}</p>
      </Page>
    </div>
  );
}
