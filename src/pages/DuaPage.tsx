import { useState } from 'react';
import { Plus, RotateCcw, Sparkles } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { AYAT_KURSI, ISTIGHFAR, MASJID_ADAB, MASJID_DUA, SAYYIDUL, TAHLIL, TASBIH, type DhikrText } from '../data/dhikr';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page } from '../components/ui';

type Tab = 'wirid' | 'sayyidul' | 'masjid' | 'kursi';

function DhikrCard({ d }: { d: DhikrText }) {
  const { t, lang } = useI18n();
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2 border-b border-line-soft pb-2">
        <h2 className="m-0 text-sm font-extrabold">{pick(d.title, lang)}</h2>
        {(d.note || d.source) && <span className="shrink-0 text-right text-[11px] font-semibold text-pine">{d.source ?? pick(d.note, lang)}</span>}
      </div>
      {d.arabic.map((a) => (
        <p key={a} dir="rtl" lang="ar" className="m-0 font-arabic text-[22px] leading-[2.1]">
          {a}
        </p>
      ))}
      <div className="rounded-xl bg-sand p-3">
        <p className="m-0 text-[11px] font-extrabold text-muted">{t('meaning')}</p>
        <p className="m-0 mt-1 text-[13px] leading-relaxed italic">“{pick(d.meaning, lang)}”</p>
      </div>
      {d.note && d.source && <p className="m-0 text-[11px] text-muted">{pick(d.note, lang)}</p>}
      {d.virtue && (
        <p className="m-0 flex items-start gap-2 text-xs leading-snug text-gold-deep">
          <Sparkles aria-hidden size={14} className="mt-0.5 shrink-0" />
          {pick(d.virtue, lang)}
        </p>
      )}
    </Card>
  );
}

function Tasbih() {
  const { t } = useI18n();
  const [counts, setCounts] = useState<Record<string, number>>({});
  return (
    <div className="flex flex-col gap-2.5">
      <h2 className="m-0 px-1 text-sm font-extrabold">{t('tasbih_title')}</h2>
      {TASBIH.map((item) => {
        const n = counts[item.key] ?? 0;
        const done = n >= 33;
        return (
          <Card key={item.key} className={`flex items-center gap-3 p-3.5 ${done ? 'border-pine bg-mint' : ''}`}>
            <div className="min-w-0 flex-1">
              <p className="m-0 text-xs font-bold">{item.label} (33x)</p>
              <p dir="rtl" lang="ar" className="m-0 font-arabic text-2xl">
                {item.arabic}
              </p>
            </div>
            <span className={`w-14 text-center text-lg font-extrabold tabular-nums ${done ? 'text-pine' : ''}`} aria-live="polite">
              {n}/33
            </span>
            <button
              type="button"
              onClick={() => setCounts((c) => ({ ...c, [item.key]: done ? 33 : n + 1 }))}
              aria-label={`${item.label} +1`}
              disabled={done}
              className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border-0 bg-ink text-gold disabled:cursor-default disabled:bg-pine disabled:text-white"
            >
              {done ? '✓' : <Plus aria-hidden size={26} />}
            </button>
            <button
              type="button"
              onClick={() => setCounts((c) => ({ ...c, [item.key]: 0 }))}
              aria-label={`${t('reset')} ${item.label}`}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-muted"
            >
              <RotateCcw aria-hidden size={18} />
            </button>
          </Card>
        );
      })}
    </div>
  );
}

export default function DuaPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<Tab>('wirid');

  return (
    <>
      <PageHeader title={t('dua_title')} subtitle={t('dua_sub')}>
        <DarkSegmented<Tab>
          label={t('dua_title')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'wirid', label: t('tab_wirid') },
            { value: 'sayyidul', label: t('tab_sayyidul') },
            { value: 'masjid', label: t('tab_masjid') },
            { value: 'kursi', label: t('tab_kursi') },
          ]}
        />
      </PageHeader>
      <Page>
        {tab === 'wirid' && (
          <>
            <DhikrCard d={ISTIGHFAR} />
            <Tasbih />
            <DhikrCard d={TAHLIL} />
          </>
        )}
        {tab === 'sayyidul' && <DhikrCard d={SAYYIDUL} />}
        {tab === 'masjid' && (
          <>
            {MASJID_DUA.map((d) => (
              <DhikrCard key={d.title.id} d={d} />
            ))}
            <section className="rounded-[20px] bg-ink p-4 text-white">
              <h2 className="m-0 text-sm font-extrabold text-gold">{t('adab_title')}</h2>
              <ul className="m-0 mt-2 flex flex-col gap-1.5 pl-4 text-[13px] leading-snug text-sub">
                {MASJID_ADAB.map((a) => (
                  <li key={a.id}>{pick(a, lang)}</li>
                ))}
              </ul>
            </section>
          </>
        )}
        {tab === 'kursi' && <DhikrCard d={AYAT_KURSI} />}
      </Page>
    </>
  );
}
