import { useEffect, useRef, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';
import { useI18n } from '../i18n';
import { KAABA, distanceKm, qiblaBearing, usePrayerLoc } from '../lib/prayerLocation';
import { PageHeader } from '../components/PageHeader';
import { Card, Page } from '../components/ui';

type OrientationEvt = DeviceOrientationEvent & { webkitCompassHeading?: number };
type PermissionFn = () => Promise<'granted' | 'denied'>;

export default function QiblaPage() {
  const { t, lang } = useI18n();
  const loc = usePrayerLoc();
  const bearing = qiblaBearing(loc);
  const km = distanceKm(loc, KAABA);
  const [heading, setHeading] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'on' | 'nosensor'>('idle');
  const gotEvent = useRef(false);

  useEffect(() => {
    if (state !== 'on') return;
    const onAbs = (e: DeviceOrientationEvent) => {
      if (e.alpha == null) return;
      gotEvent.current = true;
      setHeading((360 - e.alpha) % 360);
    };
    const onRel = (e: OrientationEvt) => {
      if (typeof e.webkitCompassHeading === 'number') {
        gotEvent.current = true;
        setHeading(e.webkitCompassHeading);
      } else if (e.absolute && e.alpha != null) {
        onAbs(e);
      }
    };
    window.addEventListener('deviceorientationabsolute', onAbs as EventListener);
    window.addEventListener('deviceorientation', onRel as EventListener);
    const timer = setTimeout(() => {
      if (!gotEvent.current) setState('nosensor');
    }, 3000);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onAbs as EventListener);
      window.removeEventListener('deviceorientation', onRel as EventListener);
      clearTimeout(timer);
    };
  }, [state]);

  const start = async () => {
    const req = (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission;
    if (typeof window.DeviceOrientationEvent === 'undefined') return setState('nosensor');
    if (typeof req === 'function') {
      try {
        if ((await req()) !== 'granted') return setState('nosensor');
      } catch {
        return setState('nosensor');
      }
    }
    setState('on');
  };

  const rose = heading == null ? 0 : -heading;
  const diff = heading == null ? null : ((bearing - heading + 540) % 360) - 180;
  const facing = diff != null && Math.abs(diff) <= 5;
  const nf = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: km < 10 ? 2 : 0 });

  return (
    <>
      <PageHeader title={t('pt_qibla_title')} subtitle={loc.name} />
      <Page>
        <Card className="flex flex-col items-center gap-3 p-5 text-center">
          {km < 0.6 ? (
            <p className="m-0 text-sm font-bold text-pine">{t('pt_qibla_haram')}</p>
          ) : (
            <>
              <div className="relative h-[280px] w-[280px]" aria-hidden>
                {/* Penanda arah ponsel (atas) */}
                <div className={`absolute top-0 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[10px] border-t-[14px] border-x-transparent ${facing ? 'border-t-pine' : 'border-t-ink'}`} />
                <div
                  className={`absolute inset-3 rounded-full border-[6px] bg-white shadow-inner transition-transform duration-200 ${facing ? 'border-pine' : 'border-mint'}`}
                  style={{ transform: `rotate(${rose}deg)` }}
                >
                  {['N', 'E', 'S', 'W'].map((d, i) => (
                    <span
                      key={d}
                      className={`absolute top-1/2 left-1/2 text-sm font-extrabold ${d === 'N' ? 'text-[#C0392B]' : 'text-muted'}`}
                      style={{ transform: `translate(-50%, -50%) rotate(${i * 90}deg) translateY(-112px) rotate(${-i * 90}deg)` }}
                    >
                      {lang === 'en' ? d : { N: 'U', E: 'T', S: 'S', W: 'B' }[d]}
                    </span>
                  ))}
                  {Array.from({ length: 72 }, (_, i) => (
                    <span
                      key={i}
                      className={`absolute top-1/2 left-1/2 w-px ${i % 6 === 0 ? 'h-3 bg-sub' : 'h-1.5 bg-line'}`}
                      style={{ transform: `translate(-50%, -50%) rotate(${i * 5}deg) translateY(-122px)` }}
                    />
                  ))}
                  {/* Jarum kiblat */}
                  <div className="absolute top-1/2 left-1/2 h-[200px] w-2" style={{ transform: `translate(-50%, -50%) rotate(${bearing}deg)` }}>
                    <div className="mx-auto h-1/2 w-2 rounded-full bg-gradient-to-t from-gold/40 to-gold-deep" />
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-2xl" style={{ transform: `translateX(-50%) rotate(${-bearing - rose}deg)` }}>
                      🕋
                    </span>
                  </div>
                  <div className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
                </div>
              </div>
              <p className="m-0 text-3xl font-extrabold tabular-nums">{bearing.toFixed(1)}°</p>
              <p className="m-0 text-xs text-muted">{t('pt_qibla_deg', { deg: bearing.toFixed(1) })}</p>
              {facing && <p className="m-0 rounded-full bg-pine px-3 py-1 text-sm font-bold text-white">✓ {t('pt_qibla_facing')}</p>}
              {state === 'idle' && (
                <button type="button" onClick={start} className="flex h-12 cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-6 font-bold text-white">
                  <Compass aria-hidden size={18} className="text-gold" /> {t('pt_qibla_start')}
                </button>
              )}
              {state === 'on' && <p className="m-0 text-xs leading-relaxed text-muted">{t('pt_qibla_hint')}</p>}
              {state === 'nosensor' && <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs leading-relaxed text-muted">{t('pt_qibla_nosensor')}</p>}
            </>
          )}
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <MapPin aria-hidden size={20} className="shrink-0 text-pine" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="m-0 font-bold">
              {loc.name}
              {loc.region ? ` – ${loc.region}` : ''}
            </p>
            <p className="m-0 text-xs text-muted">{t('pt_qibla_dist', { km: nf.format(km) })}</p>
          </div>
        </Card>
      </Page>
    </>
  );
}
