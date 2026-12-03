import { useEffect, useRef, useState } from 'react';
import { BookOpen, Mic2, Pause, Play, SkipBack, SkipForward, Users } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { TRACKS, type Track } from '../data/audio';
import { trackEvent } from '../lib/analytics';
import { PageHeader } from '../components/PageHeader';
import { SectionTabs } from '../components/SectionTabs';
import { Card, Page, SectionTitle } from '../components/ui';

const kindIcon: Record<Track['kind'], typeof Mic2> = { adhan: Mic2, talbiyah: Users, quran: BookOpen };

function fmt(sec: number) {
  if (!Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function AudioPage() {
  const { t, lang } = useI18n();
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const track = TRACKS[index];

  // Ganti lagu: muat sumber baru, lanjut putar jika sebelumnya sedang diputar
  const wantPlay = useRef(false);
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    setTime(0);
    setDuration(0);
    setError(false);
    a.load();
    if (wantPlay.current) a.play().catch(() => setError(true));
  }, [index]);

  // Kontrol dari layar kunci / earphone
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: pick(track.title, lang),
      artist: pick(track.artist, lang),
      album: 'Haramain Life',
      artwork: [{ src: '/icons/icon-512-v2.png', sizes: '512x512', type: 'image/png' }],
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => go(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => go(1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, lang]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      wantPlay.current = true;
      setLoading(true);
      a.play().catch(() => {
        setError(true);
        setLoading(false);
      });
    } else {
      wantPlay.current = false;
      a.pause();
    }
  };

  const go = (step: number) => {
    setIndex((i) => (i + step + TRACKS.length) % TRACKS.length);
  };

  const select = (i: number) => {
    if (i === index) return toggle();
    wantPlay.current = true;
    setIndex(i);
  };

  const Icon = kindIcon[track.kind];

  return (
    <>
      <PageHeader title={t('audio_title')} subtitle={t('audio_sub')}>
        <SectionTabs
          label={t('menu_imam')}
          tabs={[
            { to: '/imam', label: t('tab_imam_profile') },
            { to: '/imam/murottal', label: t('tab_imam_murottal') },
            { to: '/audio-adzan', label: t('tab_imam_audio') },
          ]}
        />
      </PageHeader>
      <Page>
        <section className="flex flex-col gap-4 rounded-[22px] bg-ink p-5 text-white" aria-label={t('now_playing')}>
          <div className="flex items-center gap-3.5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ink-2">
              <Icon aria-hidden size={30} className="text-gold" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[11px] font-extrabold tracking-wide text-gold">{t('now_playing').toUpperCase()}</p>
              <p className="m-0 mt-0.5 text-base leading-snug font-extrabold">{pick(track.title, lang)}</p>
              <p className="m-0 mt-0.5 text-xs text-sub">{pick(track.artist, lang)}</p>
            </div>
          </div>

          <div>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={1}
              value={time}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (audio.current) audio.current.currentTime = v;
                setTime(v);
              }}
              aria-label={t('seek')}
              className="w-full cursor-pointer accent-gold"
            />
            <div className="flex justify-between text-[11px] text-sub tabular-nums">
              <span>{fmt(time)}</span>
              <span>{duration ? fmt(duration) : track.duration}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6">
            <button type="button" onClick={() => go(-1)} aria-label={t('previous')} className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white">
              <SkipBack aria-hidden size={22} />
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? t('pause') : t('play')}
              className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-0 bg-gold text-ink"
            >
              {loading ? (
                <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-ink/30 border-t-ink" />
              ) : playing ? (
                <Pause aria-hidden size={28} className="fill-ink" />
              ) : (
                <Play aria-hidden size={28} className="ml-1 fill-ink" />
              )}
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t('next')} className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white">
              <SkipForward aria-hidden size={22} />
            </button>
          </div>
          {error && (
            <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
              {t('audio_error')}
            </p>
          )}
          <audio
            ref={audio}
            src={track.url}
            preload="none"
            onPlay={() => {
              setPlaying(true);
              trackEvent('play_audio', { track: track.id });
            }}
            onPlaying={() => setLoading(false)}
            onPause={() => setPlaying(false)}
            onWaiting={() => setLoading(true)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={() => {
              wantPlay.current = true;
              go(1);
            }}
            onError={() => {
              if (wantPlay.current) setError(true);
              setLoading(false);
            }}
          />
        </section>

        <section>
          <SectionTitle>{t('playlist')}</SectionTitle>
          <Card className="overflow-hidden">
            {TRACKS.map((tr, i) => {
              const TIcon = kindIcon[tr.kind];
              const active = i === index;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => select(i)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex w-full cursor-pointer items-center gap-3 border-0 border-b border-line-soft px-4 py-3 text-left last:border-b-0 ${active ? 'bg-mint' : 'bg-white'}`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-ink' : 'bg-mint'}`}>
                    {active && playing ? <Pause aria-hidden size={18} className="text-gold" /> : <TIcon aria-hidden size={18} className={active ? 'text-gold' : 'text-pine'} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{pick(tr.title, lang)}</span>
                    <span className="block truncate text-xs text-muted">{pick(tr.artist, lang)}</span>
                  </span>
                  <span className="text-xs text-muted tabular-nums">{tr.duration}</span>
                </button>
              );
            })}
          </Card>
          <p className="m-0 mt-2 px-1 text-[11px] text-muted">{t('audio_note')}</p>
        </section>
      </Page>
    </>
  );
}
