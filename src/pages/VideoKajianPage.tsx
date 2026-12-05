import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, PlayCircle, Star } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { EXTRA_LINKS, VIDEO_CATEGORIES, VIDEO_CHANNELS, VIDEO_LANGS, videoLang, type VideoCategory, type VideoLang } from '../data/videoChannels';
import { fetchChannelVideos, fetchContent, timeAgo, ytThumb, type FeedVideo } from '../lib/content';
import { trackEvent } from '../lib/analytics';
import { PageHeader } from '../components/PageHeader';
import { SectionTabs } from '../components/SectionTabs';
import { VideoSheet, type SheetVideo } from '../components/VideoSheet';
import { Card, Chips, Page, SectionTitle } from '../components/ui';

type Filter = 'pilihan' | VideoCategory;

function VideoRow({ v, onPlay, badge }: { v: { id: string; title: string; channel?: string; published?: string }; onPlay: () => void; badge?: string }) {
  const { lang } = useI18n();
  return (
    <button type="button" onClick={onPlay} className="flex w-full cursor-pointer gap-3 border-0 bg-transparent p-0 text-left text-ink">
      <span className="relative aspect-video w-[44%] shrink-0 overflow-hidden rounded-xl bg-line">
        <img src={ytThumb(v.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
        <PlayCircle aria-hidden size={30} className="absolute inset-0 m-auto text-white drop-shadow" />
        {badge && <span className="absolute top-1.5 left-1.5 rounded-md bg-gold px-1.5 py-0.5 text-[9px] font-extrabold text-ink">{badge}</span>}
      </span>
      <span className="min-w-0 flex-1 py-0.5">
        <span dir="auto" className="line-clamp-3 text-[13px] leading-snug font-bold">
          {v.title}
        </span>
        <span className="mt-1 block truncate text-[11px] text-muted">
          {v.channel && <bdi>{v.channel}</bdi>}
          {v.channel && v.published && ' · '}
          {v.published && timeAgo(v.published, lang)}
        </span>
      </span>
    </button>
  );
}

export default function VideoKajianPage() {
  const { t, lang } = useI18n();
  const [filter, setFilterState] = useState<Filter>('haram');
  const touched = useRef(false);
  const setFilter = (f: Filter) => {
    touched.current = true;
    setFilterState(f);
  };
  const [picks, setPicks] = useState<{ id: string; title: string; channel?: string; published?: string }[]>([]);
  const [feeds, setFeeds] = useState<Record<string, FeedVideo[] | 'error' | undefined>>({});
  const [playing, setPlaying] = useState<SheetVideo | null>(null);
  const [vLang, setVLang] = useState<VideoLang | 'all'>('id');

  // Video pilihan admin
  useEffect(() => {
    fetchContent('video', 30)
      .then((rows) => {
        const list = rows
          .filter((r) => r.youtube_id)
          .map((r) => ({ id: r.youtube_id as string, title: r.title, channel: r.scholar ?? r.source_name ?? undefined, published: r.published_at }));
        setPicks(list);
        // Ada video pilihan admin → tampilkan lebih dulu (kalau pengguna belum memilih kategori)
        if (list.length && !touched.current) setFilterState('pilihan');
      })
      .catch(() => setPicks([]));
  }, []);

  const loadCategory = useCallback((cat: VideoCategory) => {
    setFeeds((f) => ({ ...f, [cat]: undefined }));
    const handles = VIDEO_CHANNELS.filter((c) => c.category === cat).map((c) => c.handle);
    fetchChannelVideos(handles)
      .then((v) => setFeeds((f) => ({ ...f, [cat]: v })))
      .catch(() => setFeeds((f) => ({ ...f, [cat]: 'error' })));
  }, []);

  useEffect(() => {
    if (filter !== 'pilihan' && !(filter in feeds)) loadCategory(filter);
  }, [filter, feeds, loadCategory]);

  const play = (v: SheetVideo) => {
    setPlaying(v);
    trackEvent('play_video', { id: v.id });
  };

  const options = [
    ...(picks.length ? [{ value: 'pilihan' as Filter, label: t('video_picks') }] : []),
    ...VIDEO_CATEGORIES.map((c) => ({ value: c.value as Filter, label: pick(c.label, lang) })),
  ];
  const raw = filter === 'pilihan' ? undefined : feeds[filter];
  const channels = filter === 'pilihan' ? [] : VIDEO_CHANNELS.filter((c) => c.category === filter);
  // Kanal khutbah multibahasa: pilihan bahasa, bawaan Indonesia
  const multiling = channels.some((c) => c.multilingual);
  const present = Array.isArray(raw) ? new Set(raw.map((v) => videoLang(v.title))) : new Set<VideoLang>();
  const langOptions = [
    ...VIDEO_LANGS.filter((l) => l.value === 'id' || present.has(l.value)),
    { value: 'all' as const, label: lang === 'en' ? 'All languages' : 'Semua bahasa' },
  ];
  const list = multiling && Array.isArray(raw) && vLang !== 'all' ? raw.filter((v) => videoLang(v.title) === vLang) : raw;
  const langEmpty = multiling && Array.isArray(raw) && raw.length > 0 && Array.isArray(list) && list.length === 0;

  return (
    <div>
      <PageHeader title={t('video_title')} subtitle={t('video_sub')}>
        <SectionTabs
          label={t('menu_kajian_all')}
          tabs={[
            { to: '/kajian', label: t('tab_kajian_schedule') },
            { to: '/video-kajian', label: t('tab_kajian_video') },
          ]}
        />
      </PageHeader>
      <Page>
        <Chips label={t('video_category')} options={options} value={filter} onChange={setFilter} />

        {filter === 'pilihan' ? (
          <section>
            <SectionTitle>{t('video_picks')}</SectionTitle>
            <div className="flex flex-col gap-3.5">
              {picks.map((v) => (
                <VideoRow key={v.id} v={v} onPlay={() => play(v)} badge={t('video_pick_badge')} />
              ))}
            </div>
          </section>
        ) : (
          <>
            <section>
              <SectionTitle>{t('video_latest')}</SectionTitle>
              {multiling && Array.isArray(raw) && raw.length > 0 && (
                <div className="mb-3">
                  <Chips label={lang === 'en' ? 'Language' : 'Bahasa'} options={langOptions} value={vLang} onChange={setVLang} />
                </div>
              )}
              {langEmpty ? (
                <Card className="p-4">
                  <p className="m-0 text-[13px] text-muted">
                    {lang === 'en'
                      ? 'No recent videos in this language yet. Translations are usually uploaded after Friday prayer.'
                      : 'Belum ada video terbaru dalam bahasa ini. Terjemahan khutbah biasanya diunggah setelah shalat Jumat.'}
                  </p>
                </Card>
              ) : list === undefined ? (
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
              ) : list === 'error' || list.length === 0 ? (
                <Card className="flex flex-col items-center gap-2.5 p-5 text-center">
                  <p className="m-0 text-[13px] text-muted">{t('video_error')}</p>
                  <button
                    type="button"
                    onClick={() => loadCategory(filter)}
                    className="min-h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-[13px] font-bold text-white"
                  >
                    {t('retry')}
                  </button>
                </Card>
              ) : (
                <div className="flex flex-col gap-3.5">
                  {list.slice(0, 30).map((v) => (
                    <VideoRow key={v.id} v={v} onPlay={() => play({ id: v.id, title: v.title, channel: v.channel })} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <SectionTitle>{t('video_channels')}</SectionTitle>
              <div className="flex flex-col gap-2">
                {channels.map((c) => (
                  <a
                    key={c.handle}
                    href={`https://www.youtube.com/@${c.handle}/streams`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDE2E0] text-[#C4302B]">
                      <PlayCircle aria-hidden size={22} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-extrabold" dir="auto">
                        {c.name}
                      </span>
                      <span className="block text-[11px] leading-snug text-muted">@{c.handle} · {pick(c.desc, lang)}</span>
                    </span>
                    <ExternalLink aria-hidden size={16} className="shrink-0 text-muted" />
                  </a>
                ))}
              </div>
              {(filter === 'syaikh' || filter === 'haram') && (
                <div className="mt-2 flex flex-col gap-2">
                  {EXTRA_LINKS.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-pine">
                        <Star aria-hidden size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-extrabold">{l.name}</span>
                        <span className="block text-[11px] text-muted">{pick(l.desc, lang)}</span>
                      </span>
                      <ExternalLink aria-hidden size={16} className="shrink-0 text-muted" />
                    </a>
                  ))}
                </div>
              )}
              <p className="m-0 mt-2.5 text-[11px] leading-snug text-muted">{t('video_live_tip')}</p>
            </section>
          </>
        )}
        <div className="h-2" />
      </Page>
      <VideoSheet video={playing} onClose={() => setPlaying(null)} />
    </div>
  );
}
