import { useCallback, useEffect, useState } from 'react';
import { ahad } from '../lib/hari';
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, Moon, RefreshCw, Sun, Thermometer, Wind, type LucideIcon } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { AST_TZ } from '../lib/prayer';
import { describeCode, fetchWeather, heatAdvice, type WeatherData, type WeatherKind } from '../lib/weather';
import { PageHeader } from '../components/PageHeader';
import { Card, CityToggle, Page, SectionTitle } from '../components/ui';

const kindIcon: Record<WeatherKind, LucideIcon> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  storm: CloudLightning,
  dust: CloudFog,
};

const levelStyle = {
  ok: 'bg-mint text-pine',
  warm: 'bg-cream text-[#6B4A0C]',
  hot: 'bg-[#FDE8D7] text-[#8A3A0A]',
  extreme: 'bg-[#FDE2E0] text-[#9B1C14]',
};

export default function WeatherPage() {
  const { t, lang } = useI18n();
  const { city } = useAppState();
  const [data, setData] = useState<WeatherData | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  const load = useCallback(
    (signal?: AbortSignal) => {
      setState('loading');
      fetchWeather(city, signal)
        .then((d) => {
          setData(d);
          setState('ok');
        })
        .catch((e) => {
          if (e?.name !== 'AbortError') setState('error');
        });
    },
    [city],
  );

  useEffect(() => {
    const ac = new AbortController();
    setData(null);
    load(ac.signal);
    return () => ac.abort();
  }, [load]);

  const dayName = (iso: string, i: number) => {
    if (i === 0) return t('today');
    const d = new Date(`${iso}T12:00:00+03:00`);
    return ahad(new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', { weekday: 'short', day: 'numeric', timeZone: AST_TZ }).format(d));
  };

  const now = data?.now;
  const today = data?.days[0];
  const desc = now ? describeCode(now.code, lang) : null;
  const NowIcon = desc ? (desc.kind === 'clear' && now && !now.isDay ? Moon : kindIcon[desc.kind]) : Sun;
  const advice = now && today ? heatAdvice(now.feels, today.uv, lang) : null;

  return (
    <>
      <PageHeader title={t('weather_title')} subtitle={t('weather_sub')}>
        <CityToggle />
      </PageHeader>
      <Page>
        {state === 'error' && !data && (
          <Card className="flex flex-col items-center gap-3 p-5 text-center">
            <p className="m-0 text-sm text-muted">{t('weather_error')}</p>
            <button
              type="button"
              onClick={() => load()}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-5 text-sm font-bold text-white"
            >
              <RefreshCw aria-hidden size={16} /> {t('retry')}
            </button>
          </Card>
        )}

        {state === 'loading' && !data && (
          <div className="h-[200px] animate-pulse rounded-[22px] bg-line" role="status" aria-label={t('loading')} />
        )}

        {now && desc && (
          <section className="flex flex-col gap-4 rounded-[22px] bg-ink p-5 text-white" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-xs font-extrabold tracking-wide text-gold">{t('weather_now').toUpperCase()}</p>
                <p className="m-0 mt-1 text-[52px] leading-none font-extrabold tracking-tight">{now.temp}°</p>
                <p className="m-0 mt-1.5 text-sm font-semibold">{desc.label}</p>
              </div>
              <NowIcon aria-hidden size={72} strokeWidth={1.4} className="text-gold" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { Icon: Thermometer, label: t('feels_like'), value: `${now.feels}°` },
                { Icon: Droplets, label: t('humidity'), value: `${now.humidity}%` },
                { Icon: Wind, label: t('wind'), value: `${now.wind} ${t('kmh')}` },
              ].map(({ Icon, label, value }) => (
                <div key={label} className="rounded-[14px] bg-ink-2 px-3 py-2.5">
                  <p className="m-0 flex items-center gap-1 text-[11px] text-sub">
                    <Icon aria-hidden size={13} /> {label}
                  </p>
                  <p className="m-0 mt-0.5 text-base font-extrabold">{value}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {advice && today && (
          <div className={`rounded-[18px] px-4 py-3.5 ${levelStyle[advice.level]}`}>
            <p className="m-0 text-xs font-extrabold">
              {t('worship_tips')} · UV {today.uv}
            </p>
            <p className="m-0 mt-1 text-[13px] leading-normal font-semibold">{advice.text}</p>
          </div>
        )}

        {data && (
          <section>
            <SectionTitle>{t('forecast_5')}</SectionTitle>
            <Card className="overflow-hidden">
              {data.days.map((d, i) => {
                const dd = describeCode(d.code, lang);
                const Icon = kindIcon[dd.kind];
                return (
                  <div key={d.date} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                    <span className="w-[72px] shrink-0 text-[13px] font-bold">{dayName(d.date, i)}</span>
                    <Icon aria-hidden size={22} className="shrink-0 text-pine" />
                    <span className="min-w-0 flex-1 truncate text-xs text-muted">{dd.label}</span>
                    <span className="text-sm font-extrabold tabular-nums">
                      {d.max}° <span className="font-semibold text-muted">/ {d.min}°</span>
                    </span>
                  </div>
                );
              })}
            </Card>
            <p className="m-0 mt-2 px-1 text-[11px] text-muted">
              {t('weather_source')} ·{' '}
              {new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', { hour: '2-digit', minute: '2-digit', timeZone: AST_TZ }).format(data.fetchedAt)} AST
            </p>
          </section>
        )}
      </Page>
    </>
  );
}
