import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { ExternalLink, Mic, Play, VolumeX } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { useNow } from '../hooks/useNow';
import { isFridayAst, nextPrayer, remaining, formatAst, type City } from '../lib/prayer';
import { crowdNow } from '../lib/crowd';
import { trackEvent } from '../lib/analytics';
import { embedUrl, loadYouTubeApi, type LiveSource } from '../lib/youtube';
import { FRIDAY_KHATIB, STREAMS } from '../data/portal';
import { PageHeader } from '../components/PageHeader';
import { Card, CityToggle, Page } from '../components/ui';

const LANGS = [
  { id: 'id', label: 'Indonesia', name: 'BAHASA INDONESIA' },
  { id: 'en', label: 'English', name: 'ENGLISH' },
  { id: 'ms', label: 'Melayu', name: 'BAHASA MELAYU' },
  { id: 'ur', label: 'اردو', name: 'URDU' },
  { id: 'tr', label: 'Türkçe', name: 'TÜRKÇE' },
  { id: 'fr', label: 'Français', name: 'FRANÇAIS' },
  { id: 'ar', label: 'العربية', name: 'العربية' },
];

/** true bila pengguna sudah mengetuk/mengklik halaman ini (syarat autoplay bersuara). */
function canAutoplayWithSound(): boolean {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  // Peramban tanpa API ini (Safari lama): anggap sudah berinteraksi bila datang dari navigasi di dalam aplikasi
  return ua ? ua.hasBeenActive : (window.history.state?.idx ?? 0) > 0;
}

type Source = LiveSource | { kind: 'hls'; url: string };

/** Pemutar siaran HLS (m3u8): native di Safari/iOS, hls.js di peramban lain. */
function HlsVideo({ url, muted, onError, title }: { url: string; muted: boolean; onError: () => void; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const failRef = useRef(onError);
  failRef.current = onError;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let alive = true;
    let hls: { destroy: () => void } | null = null;
    const fail = () => alive && failRef.current();
    const start = () => {
      video.play().catch(() => {
        // Autoplay bersuara ditolak peramban → putar senyap agar siaran tetap berjalan
        if (!alive) return;
        video.muted = true;
        video.play().catch(() => {});
      });
    };
    // Bila tak ada data sama sekali dalam 20 detik, anggap gagal
    const timer = window.setTimeout(() => {
      if (video.readyState < 2) fail();
    }, 20000);

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      video.addEventListener('error', fail);
      start();
    } else {
      import('hls.js/light')
        .then(({ default: Hls }) => {
          if (!alive) return;
          if (!Hls.isSupported()) return fail();
          const h = new Hls({ liveDurationInfinity: true, backBufferLength: 30 });
          hls = h;
          h.on(Hls.Events.ERROR, (_e, data) => {
            if (!data.fatal) return;
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR) h.recoverMediaError();
            else fail();
          });
          h.on(Hls.Events.MANIFEST_PARSED, start);
          h.loadSource(url);
          h.attachMedia(video);
        })
        .catch(fail);
    }
    return () => {
      alive = false;
      window.clearTimeout(timer);
      video.removeEventListener('error', fail);
      hls?.destroy();
      video.removeAttribute('src');
      video.load();
    };
  }, [url]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full bg-black object-contain"
      muted={muted}
      playsInline
      controls
      autoPlay
      title={title}
    />
  );
}

function LivePlayer({ city }: { city: City }) {
  const { t } = useI18n();
  const stream = STREAMS[city];
  // Urutan sumber: siaran HLS langsung → video siaran YouTube yang diketahui aktif → siaran kanal resmi.
  // ID siaran YouTube bisa berganti sewaktu-waktu, jadi bila satu gagal, pindah otomatis ke berikutnya.
  const sources = useMemo<Source[]>(
    () => [
      ...(stream.hlsUrls ?? []).map((url) => ({ kind: 'hls' as const, url })),
      ...(stream.videoIds ?? []).map((id) => ({ kind: 'video' as const, id })),
      { kind: 'channel' as const, id: stream.channelId },
    ],
    [stream],
  );
  // Putar otomatis dengan suara (mengikuti volume perangkat). Peramban hanya mengizinkannya
  // bila pengguna sudah berinteraksi dengan halaman (misal mengetuk menu Live). Jika halaman
  // dibuka langsung dari tautan tanpa interaksi, video diputar senyap agar tetap berjalan.
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(() => !canAutoplayWithSound());
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const mosque = t(city === 'makkah' ? 'haram' : 'nabawi');

  useEffect(() => {
    setPlaying(true);
    setMuted(!canAutoplayWithSound());
    setIndex(0);
    setFailed(false);
    trackEvent('play_live', { city, auto: true });
  }, [city]);

  const current = sources[index];
  const advance = () =>
    setIndex((i) => {
      if (i + 1 < sources.length) return i + 1;
      setFailed(true);
      return i;
    });

  // Pantau error pemutar YouTube; bila sumber tidak tersedia, coba sumber berikutnya
  useEffect(() => {
    if (!playing || !frame.current || current.kind === 'hls') return;
    let player: { destroy: () => void } | null = null;
    let alive = true;
    loadYouTubeApi()
      .then((YT) => {
        if (!alive || !frame.current) return;
        player = new YT.Player(frame.current, {
          events: {
            onError: () => {
              if (alive) advance();
            },
          },
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
      // destroy() akan menghapus iframe; cukup lepaskan referensi
      player = null;
    };
  }, [playing, index, sources.length]);

  const nextSource = () => {
    setFailed(false);
    setIndex((i) => (i + 1) % sources.length);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-video overflow-hidden rounded-[22px] bg-[#0B1712]">
        {playing && current.kind === 'hls' ? (
          <HlsVideo key={`${city}-${index}`} url={current.url} muted={muted} onError={advance} title={t('live_title')} />
        ) : playing ? (
          <iframe
            ref={frame}
            key={`${city}-${index}`}
            className="absolute inset-0 h-full w-full border-0"
            src={embedUrl(current as LiveSource, muted)}
            title={t('live_title')}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setMuted(false);
              setPlaying(true);
              trackEvent('play_live', { city });
            }}
            aria-label={t('play_youtube')}
            className="group absolute inset-0 flex cursor-pointer items-center justify-center border-0 bg-transparent p-0"
          >
            <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#1E4A35_0%,#0B1712_70%)]" />
            <span className="absolute right-3 bottom-3 left-3 text-left text-xs font-semibold text-sub">{mosque}</span>
            <span className="absolute top-3 left-3 rounded-lg bg-live px-[9px] py-[3px] text-[11px] font-extrabold text-white">LIVE</span>
            <span className="relative flex h-12 w-[68px] items-center justify-center rounded-[14px] bg-[#E53935] transition-transform group-hover:scale-105">
              <Play aria-hidden size={24} className="fill-white text-white" />
            </span>
          </button>
        )}
      </div>
      {playing && muted && !failed && (
        <p className="m-0 flex items-center gap-1.5 px-1 text-xs text-muted">
          <VolumeX aria-hidden size={14} className="shrink-0" /> {t('autoplay_muted')}
        </p>
      )}
      {failed && (
        <p role="alert" className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
          {t('live_unavailable')}
          <button type="button" onClick={nextSource} className="cursor-pointer border-0 bg-transparent p-0 font-extrabold text-[#9B1C14] underline">
            {t('other_source')}
          </button>
          <a href={stream.externalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-extrabold underline">
            {t('open_youtube')} <ExternalLink aria-hidden size={12} />
          </a>
        </p>
      )}
    </div>
  );
}

function KhutbahCard({ city }: { city: City }) {
  const { t, lang } = useI18n();
  const [trLang, setTrLang] = useState(lang === 'en' ? 'en' : 'id');
  const [big, setBig] = useState(false);
  const khatib = FRIDAY_KHATIB[city];
  const current = LANGS.find((l) => l.id === trLang) ?? LANGS[0];
  const rtl = trLang === 'ar' || trLang === 'ur';
  const mosque = t(city === 'makkah' ? 'haram' : 'nabawi');

  return (
    <section className="flex flex-col gap-3 rounded-[22px] bg-ink p-4" aria-label={t('khutbah_title')}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-live px-2 py-[3px] text-[10px] font-extrabold text-white">LIVE</span>
            <span className="text-[11px] font-extrabold tracking-wide text-gold">{t('friday_only')}</span>
          </div>
          <h2 className="m-0 mt-1.5 text-[17px] font-extrabold text-white">{t('khutbah_title')}</h2>
          <p className="m-0 mt-0.5 text-xs text-sub">{t('khutbah_when', { mosque })}</p>
          {khatib && (
            <p className="m-0 mt-1.5 text-xs text-white">
              {t('khatib')}: <strong>{khatib.khateebName}</strong>
            </p>
          )}
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-ink-2">
          <Mic aria-hidden size={22} className="text-gold" />
        </span>
      </div>

      <div>
        <p className="m-0 mb-2 text-xs font-bold text-sub">{t('choose_language')}</p>
        <div role="radiogroup" aria-label={t('choose_language')} className="flex flex-wrap gap-1.5">
          {LANGS.map((l) => {
            const on = l.id === trLang;
            return (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTrLang(l.id)}
                className={`min-h-9 cursor-pointer rounded-[11px] px-3 text-xs font-bold ${
                  on ? 'border-0 bg-gold text-ink' : 'border border-ink-edge bg-transparent text-white'
                }`}
              >
                {l.label}
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="flex flex-col gap-2 rounded-2xl bg-sand p-3.5">
        <p className="m-0 text-[11px] font-extrabold text-muted">{t('live_translation', { lang: current.name })}</p>
        <p dir={rtl ? 'rtl' : 'ltr'} className={`m-0 leading-normal font-semibold ${big ? 'text-lg' : 'text-[15px]'}`}>
          {t('translation_pending')}
        </p>
        <p className="m-0 text-xs text-muted">{t('translation_source_soon')}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled
          title={t('coming_soon')}
          className="h-11 cursor-not-allowed rounded-[14px] border border-ink-edge bg-transparent text-[12px] font-bold text-sub"
        >
          {t('audio_soon')}
        </button>
        <button
          type="button"
          onClick={() => setBig(!big)}
          className="h-11 cursor-pointer rounded-[14px] border border-ink-edge bg-transparent text-[13px] font-bold text-white"
        >
          {big ? t('smaller_text') : t('bigger_text')}
        </button>
      </div>
    </section>
  );
}

export default function LivePage() {
  const { city: param } = useParams();
  const { t, lang } = useI18n();
  const { setCity } = useAppState();
  const navigate = useNavigate();
  const now = useNow(15000);

  if (param !== 'makkah' && param !== 'madinah') return <Navigate to="/live/makkah" replace />;
  const city: City = param;
  const next = nextPrayer(city, now);
  const left = remaining(next.time, now);
  const crowd = crowdNow(city, now, lang);
  const mosque = t(city === 'makkah' ? 'haram' : 'nabawi');

  const changeCity = (c: City) => {
    setCity(c);
    navigate(`/live/${c}`, { replace: true });
  };

  return (
    <>
      <PageHeader title={t('live_title')} subtitle={t('live_sub', { mosque })}>
        <CityToggle value={city} onChange={changeCity} />
      </PageHeader>
      <Page>
        <LivePlayer city={city} />
        {isFridayAst(now) && <KhutbahCard city={city} />}
        <div className="grid grid-cols-2 gap-2.5">
          <Card className="p-3.5">
            <p className="m-0 text-xs font-semibold text-muted">{t('next_prayer')}</p>
            <p className="m-0 mt-1 text-lg font-extrabold tabular-nums">
              {t(next.key)} {next.label}
            </p>
            <p className="m-0 text-xs text-muted">
              {left.h > 0 && `${left.h} ${t('hour')} `}
              {left.m} {t('minute')} {t('in_time')}
            </p>
          </Card>
          <Card className="p-3.5">
            <p className="m-0 text-xs font-semibold text-muted">
              {t('crowd')} ({t('estimate')})
            </p>
            <p className="m-0 mt-1 text-lg font-extrabold">
              {crowd.status} · {crowd.density}%
            </p>
            <Link to="/tren" className="text-xs font-bold text-leaf">
              {t('see_trend')}
            </Link>
          </Card>
        </div>
        <p className="m-0 px-1 text-xs text-muted">
          {pick(STREAMS[city].shortSubtitle, lang)} · AST {formatAst(now)}
        </p>
      </Page>
    </>
  );
}
