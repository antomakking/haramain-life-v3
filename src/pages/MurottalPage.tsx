import { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import type { City } from '../lib/prayer';
import { HIJRI_MONTH_NAMES, MUROTTAL_IMAMS, MUROTTAL_PRAYERS, MUROTTAL_SOURCES, type MurottalPrayer, type MurottalVideo } from '../data/murottal';
import { ytThumb } from '../lib/content';
import { trackEvent } from '../lib/analytics';
import { PageHeader } from '../components/PageHeader';
import { SectionTabs } from '../components/SectionTabs';
import { VideoSheet, type SheetVideo } from '../components/VideoSheet';
import { Card, CityToggle, Page, SectionTitle } from '../components/ui';

const OTHER = 'lainnya';

function ScrollChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13px] font-bold whitespace-nowrap ${
              on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
            }`}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={`rounded-full px-1.5 text-[10px] leading-4 font-extrabold ${on ? 'bg-gold text-ink' : 'bg-line text-muted'}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function MurottalPage() {
  const { t, lang } = useI18n();
  const { city } = useAppState();
  const [videos, setVideos] = useState<MurottalVideo[] | 'error' | undefined>(undefined);
  // Pilihan imam & shalat disimpan per kota; ganti kota → kembali ke "Semua"
  const [sel, setSel] = useState<{ city: City; imam: string; prayer: MurottalPrayer | 'all' }>({ city, imam: 'all', prayer: 'all' });
  const imam = sel.city === city ? sel.imam : 'all';
  const prayer = sel.city === city ? sel.prayer : 'all';
  const setImam = (v: string) => setSel({ city, imam: v, prayer: 'all' });
  const setPrayer = (p: MurottalPrayer | 'all') => setSel({ city, imam, prayer: p });
  const [playing, setPlaying] = useState<SheetVideo | null>(null);
  const [shown, setShown] = useState({ key: '', n: 40 });

  const load = useCallback(() => {
    setVideos(undefined);
    fetch('/api/murottal')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((j: { videos?: MurottalVideo[] }) => setVideos(j.videos ?? []))
      .catch(() => setVideos('error'));
  }, []);

  useEffect(load, [load]);

  const cityVideos = useMemo(() => (Array.isArray(videos) ? videos.filter((v) => v.city === city) : []), [videos, city]);

  const imamOptions = useMemo(() => {
    const count = (id: string | null) => cityVideos.filter((v) => (v.imam ?? OTHER) === id).length;
    const known = MUROTTAL_IMAMS.filter((im) => im.city === city)
      .map((im) => ({ value: im.id, label: im.name, count: count(im.id) }))
      .filter((o) => o.count > 0)
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    const other = count(OTHER);
    return [
      { value: 'all', label: t('murottal_all'), count: cityVideos.length },
      ...known,
      ...(other ? [{ value: OTHER, label: t('murottal_other'), count: other }] : []),
    ];
  }, [cityVideos, city, t]);

  const byImam = useMemo(() => (imam === 'all' ? cityVideos : cityVideos.filter((v) => (v.imam ?? OTHER) === imam)), [cityVideos, imam]);

  const prayerOptions = useMemo(() => {
    const present = MUROTTAL_PRAYERS.filter((p) => byImam.some((v) => v.prayer === p.value));
    return [{ value: 'all' as const, label: t('murottal_all_prayers') }, ...present.map((p) => ({ value: p.value, label: pick(p.label, lang) }))];
  }, [byImam, lang, t]);

  const list = prayer === 'all' ? byImam : byImam.filter((v) => v.prayer === prayer);
  const listKey = `${city}|${imam}|${prayer}`;
  const limit = shown.key === listKey ? shown.n : 40;
  const imamName = (id: string | null) => MUROTTAL_IMAMS.find((im) => im.id === id)?.name;
  const prayerName = (p: MurottalPrayer | null) => {
    const found = MUROTTAL_PRAYERS.find((x) => x.value === p);
    return found ? pick(found.label, lang) : '';
  };
  const hijriText = (h: MurottalVideo['hijri']) => (h ? `${h[2]} ${pick(HIJRI_MONTH_NAMES[h[1] - 1], lang)} ${h[0]} H` : '');

  const play = (v: MurottalVideo) => {
    setPlaying({ id: v.id, title: v.title, channel: v.channel });
    trackEvent('play_video', { id: v.id, kind: 'murottal' });
  };

  const mosque = t(city === 'makkah' ? 'haram' : 'nabawi');
  const sources = MUROTTAL_SOURCES.filter((s) => s.city === city);

  return (
    <>
      <PageHeader title={t('murottal_title')} subtitle={t('murottal_sub')}>
        <SectionTabs
          label={t('menu_imam')}
          tabs={[
            { to: '/imam', label: t('tab_imam_profile') },
            { to: '/imam/murottal', label: t('tab_imam_murottal') },
            { to: '/audio-adzan', label: t('tab_imam_audio') },
          ]}
        />
        <CityToggle />
      </PageHeader>
      <Page>
        {videos === undefined ? (
          <div className="flex flex-col gap-3.5" role="status" aria-label={t('loading')}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="aspect-video w-[44%] animate-pulse rounded-xl bg-line" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 animate-pulse rounded bg-line" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-line" />
                </div>
              </div>
            ))}
          </div>
        ) : videos === 'error' || cityVideos.length === 0 ? (
          <Card className="flex flex-col items-center gap-2.5 p-5 text-center">
            <p className="m-0 text-[13px] text-muted">{t('murottal_error')}</p>
            <button type="button" onClick={load} className="min-h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-[13px] font-bold text-white">
              {t('retry')}
            </button>
          </Card>
        ) : (
          <>
            <section className="flex flex-col gap-2">
              <p className="m-0 text-xs font-extrabold tracking-wide text-muted uppercase">{t('murottal_by_imam')}</p>
              <ScrollChips
                label={t('murottal_by_imam')}
                options={imamOptions}
                value={imam}
                onChange={setImam}
              />
              {prayerOptions.length > 2 && <ScrollChips label={t('murottal_by_prayer')} options={prayerOptions} value={prayer} onChange={setPrayer} />}
            </section>

            <section>
              <SectionTitle right={<span className="text-xs font-semibold text-muted">{t('murottal_count', { n: list.length })}</span>}>
                {imam === 'all' ? mosque : (imamName(imam) ?? t('murottal_other'))}
              </SectionTitle>
              <div className="flex flex-col gap-3.5">
                {list.slice(0, limit).map((v) => (
                  <button key={v.id} type="button" onClick={() => play(v)} className="flex w-full cursor-pointer gap-3 border-0 bg-transparent p-0 text-left text-ink">
                    <span className="relative aspect-video w-[44%] shrink-0 overflow-hidden rounded-xl bg-line">
                      <img src={ytThumb(v.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
                      <PlayCircle aria-hidden size={30} className="absolute inset-0 m-auto text-white drop-shadow" />
                      {v.duration && (
                        <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">{v.duration}</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1 py-0.5">
                      <span className="block text-[13px] leading-snug font-extrabold">{imamName(v.imam) ?? t('murottal_other')}</span>
                      <span className="mt-0.5 block text-xs font-bold text-pine">
                        {[prayerName(v.prayer), hijriText(v.hijri)].filter(Boolean).join(' · ')}
                      </span>
                      <span dir="rtl" className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted">
                        {v.title}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {list.length > limit && (
                <button
                  type="button"
                  onClick={() => setShown({ key: listKey, n: limit + 40 })}
                  className="mt-3.5 min-h-11 w-full cursor-pointer rounded-xl border border-line bg-white text-[13px] font-bold text-ink"
                >
                  {t('murottal_more', { n: list.length - limit })}
                </button>
              )}
            </section>
          </>
        )}

        <section>
          <SectionTitle>{t('murottal_source')}</SectionTitle>
          <div className="flex flex-col gap-2">
            {sources.map((s) => (
              <a
                key={s.handle}
                href={`https://www.youtube.com/@${s.handle}/videos`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDE2E0] text-[#C4302B]">
                  <PlayCircle aria-hidden size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-extrabold" dir="auto">
                    {s.name}
                  </span>
                  <span className="block text-[11px] text-muted">@{s.handle}</span>
                </span>
                <ExternalLink aria-hidden size={16} className="shrink-0 text-muted" />
              </a>
            ))}
          </div>
        </section>
        <div className="h-2" />
      </Page>
      <VideoSheet video={playing} onClose={() => setPlaying(null)} hideYoutubeLink />
    </>
  );
}
