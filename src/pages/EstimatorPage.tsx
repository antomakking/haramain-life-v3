import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useI18n } from '../i18n';
import { reactTranslations } from '../translations';
import { useNow } from '../hooks/useNow';
import { calculateManasik, type SaiMode, type TahallulMode, type ThawafFloor } from '../lib/manasik';
import { formatMinutes, getSaudiNowDate } from '../lib/time';
import { PageHeader } from '../components/PageHeader';
import { crowdNow } from '../lib/crowd';
import { trackEvent } from '../lib/analytics';
import { Card, Chips, Page, SectionTitle } from '../components/ui';

interface Opt<T extends string> {
  id: T;
  name: string;
  desc: string;
  badge: string;
}

function OptionList<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Opt<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <section>
      <SectionTitle>{label}</SectionTitle>
      <div role="radiogroup" aria-label={label} className="flex flex-col gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.id)}
              className={`flex w-full cursor-pointer flex-col gap-0.5 rounded-2xl bg-white px-3.5 py-2.5 text-left ${
                on ? 'border-2 border-ink' : 'border border-line'
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold">{o.name}</span>
                <span className="shrink-0 text-[11px] font-extrabold text-gold-deep tabular-nums">{o.badge}</span>
              </span>
              <span className="line-clamp-2 text-[11px] text-muted">{o.desc}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function EstimatorPage() {
  const { t, lang } = useI18n();
  const tr = reactTranslations[lang];
  const now = useNow(30000);
  const nowAst = getSaudiNowDate();

  const [hourMode, setHourMode] = useState<'now' | number>('now');
  const [floor, setFloor] = useState<ThawafFloor>('ground');
  const [sai, setSai] = useState<SaiMode>('walk_normal');
  const [tah, setTah] = useState<TahallulMode>('self_marwah');
  const [copied, setCopied] = useState(false);

  const startHour = hourMode === 'now' ? nowAst.getHours() : hourMode;
  const startMinute = hourMode === 'now' ? nowAst.getMinutes() : 0;
  // Jam yang sudah lewat hari ini berarti rencana untuk esok
  const crowd = crowdNow('makkah', new Date(now.getTime() + ((startHour - nowAst.getHours() + 24) % 24) * 3600_000), lang);
  const floorItem = tr.thawaf_floors.find((f) => f.id === floor) ?? tr.thawaf_floors[0];
  const tahItem = tr.tahallul_modes.find((m) => m.id === tah) ?? tr.tahallul_modes[0];

  const calc = useMemo(
    () =>
      calculateManasik({
        densityPercent: crowd.density,
        startHour,
        startMinute,
        thawafFloor: floorItem,
        saiMode: sai,
        tahallul: tahItem,
      }),
    [crowd.density, startHour, startMinute, floorItem, sai, tahItem],
  );

  const { times } = calc;
  const steps = [
    { min: calc.thawafDuration, from: times.start, to: times.afterThawaf },
    { min: calc.prayerAndZamzamDuration, from: times.afterThawaf, to: times.afterPrayerZamzam },
    { min: calc.transitionDuration, from: times.afterPrayerZamzam, to: times.startSai },
    { min: calc.saiDuration, from: times.startSai, to: times.afterSai },
    { min: calc.tahallulDuration, from: times.afterSai, to: times.finish },
  ];

  const hourOptions: { value: 'now' | number; label: string }[] = [
    { value: 'now', label: t('est_now') },
    ...tr.preset_hours.map((p) => ({ value: p.h, label: `${String(p.h).padStart(2, '0')}:00` })),
  ];

  const copyPlan = async () => {
    const text = [
      tr.copy_header,
      '━━━━━━━━━━━━━━━━━━',
      `⏱️ ${tr.copy_total_duration}: ${formatMinutes(calc.totalMinutes, lang)}`,
      `📍 ${tr.copy_density_status}: ${crowd.density}% (${crowd.status})`,
      `🕒 ${tr.copy_start_time}: ${times.start}`,
      `🏁 ${tr.copy_finish_time}: ${times.finish}`,
      `🚶 ${tr.copy_total_distance}: ~${calc.totalDistanceKm} km (${calc.caloriesBurned} kcal)`,
      '',
      `📌 ${tr.copy_breakdown_title}`,
      ...steps.map((s, i) => `${i + 1}. ${tr[`copy_step${i + 1}` as 'copy_step1']}: ~${s.min} ${tr.time_min_unit} (${s.from} - ${s.to})`),
      '',
      `💡 ${tr.copy_note}`,
      tr.copy_source,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      trackEvent('copy_estimator', { hour: startHour, floor, sai, tah });
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  return (
    <>
      <PageHeader title={t('est_title')} subtitle={t('est_sub')} />
      <Page>
        <section>
          <SectionTitle
            right={
              <span className="text-xs font-bold text-gold-deep">
                {crowd.status} · {crowd.density}%
              </span>
            }
          >
            {t('est_start')}
          </SectionTitle>
          <Chips label={t('est_start')} options={hourOptions} value={hourMode} onChange={setHourMode} />
          <input
            type="range"
            min={0}
            max={23}
            value={startHour}
            onChange={(e) => setHourMode(Number(e.target.value))}
            aria-label={t('est_start')}
            className="mt-3 w-full cursor-pointer accent-ink"
          />
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-2.5 rounded-full bg-ink" style={{ width: `${crowd.density}%` }} />
          </div>
          <p className="m-0 mt-1.5 text-xs text-muted">{crowd.advice}</p>
        </section>

        <OptionList<ThawafFloor>
          label={t('est_floor')}
          value={floor}
          onChange={setFloor}
          options={tr.thawaf_floors.map((f) => ({ id: f.id, name: f.name, desc: f.desc, badge: `~${f.distanceKm} km` }))}
        />
        <OptionList<SaiMode>
          label={t('est_sai')}
          value={sai}
          onChange={setSai}
          options={tr.sai_modes.map((m) => ({ id: m.id, name: m.name, desc: m.desc, badge: '3.15 km' }))}
        />
        <OptionList<TahallulMode>
          label={t('est_tahallul')}
          value={tah}
          onChange={setTah}
          options={tr.tahallul_modes.map((m) => ({ id: m.id, name: m.name, desc: m.desc, badge: `~${m.minutes} ${tr.time_min_unit}` }))}
        />

        <section aria-live="polite" className="flex flex-col gap-3 rounded-[22px] bg-ink p-[18px] text-white">
          <p className="m-0 text-xs font-extrabold tracking-wide text-gold">{t('est_total')}</p>
          <p className="m-0 text-[32px] font-extrabold tracking-tight">{formatMinutes(calc.totalMinutes, lang)}</p>
          <div className="flex flex-wrap gap-2 text-[13px]">
            <span className="rounded-[10px] bg-ink-2 px-2.5 py-1.5">{t('est_begin', { t: times.start })}</span>
            <span className="rounded-[10px] bg-gold px-2.5 py-1.5 font-extrabold text-ink">{t('est_finish', { t: times.finish })}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-[14px] bg-ink-2 px-3 py-2.5">
              <p className="m-0 text-[11px] text-sub">{t('est_distance')}</p>
              <p className="m-0 text-base font-extrabold">~{calc.totalDistanceKm} km</p>
            </div>
            <div className="rounded-[14px] bg-ink-2 px-3 py-2.5">
              <p className="m-0 text-[11px] text-sub">{t('est_calories')}</p>
              <p className="m-0 text-base font-extrabold">~{calc.caloriesBurned} kcal</p>
            </div>
          </div>
        </section>

        <section>
          <SectionTitle>{t('est_steps')}</SectionTitle>
          <Card className="overflow-hidden">
            <ol className="m-0 list-none p-0">
              {steps.map((s, i) => (
                <li key={i} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-white">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm font-bold">{tr.timeline_steps[i]?.title}</span>
                  <span className="text-right text-xs text-muted tabular-nums">
                    ~{s.min} {t('minutes_short')}
                    <br />
                    {s.from.replace(' AST', '')}–{s.to.replace(' AST', '')}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        <button
          type="button"
          onClick={copyPlan}
          className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-ink bg-white text-sm font-extrabold text-ink"
        >
          {copied ? <Check aria-hidden size={18} /> : <Copy aria-hidden size={18} />}
          {copied ? t('est_copied') : t('est_copy')}
        </button>
      </Page>
    </>
  );
}
