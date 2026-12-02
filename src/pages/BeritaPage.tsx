import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ExternalLink, Newspaper } from 'lucide-react';
import { useI18n } from '../i18n';
import { fetchAutoNews, fetchContent, fetchContentById, timeAgo, type ContentItem, type FeedNews, type NewsLang } from '../lib/content';
import { PageHeader } from '../components/PageHeader';
import { Card, Chips, Page, SectionTitle } from '../components/ui';

function Skeleton({ rows = 3 }: { rows?: number }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-2.5" role="status" aria-label={t('loading')}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-line" />
      ))}
    </div>
  );
}

/** Detail berita dari admin. */
function BeritaDetail({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const [item, setItem] = useState<ContentItem | null | 'none'>(null);
  useEffect(() => {
    fetchContentById(id)
      .then((r) => setItem(r ?? 'none'))
      .catch(() => setItem('none'));
  }, [id]);

  return (
    <div>
      <PageHeader title={t('news_title')} subtitle={t('news_sub')} />
      <Page>
        {item === null ? (
          <Skeleton rows={2} />
        ) : item === 'none' ? (
          <Card className="flex flex-col items-center gap-3 p-6 text-center">
            <p className="m-0 text-sm font-bold">{t('news_not_found')}</p>
            <Link to="/berita" className="flex min-h-10 items-center rounded-xl bg-ink px-4 text-[13px] font-bold text-white">
              {t('news_back')}
            </Link>
          </Card>
        ) : (
          <article className="flex flex-col gap-3">
            {item.image_url && <img src={item.image_url} alt="" className="w-full rounded-2xl bg-line object-cover" />}
            <p className="m-0 text-[11px] font-extrabold text-gold-deep">
              {[item.source_name || 'Haramain Life', timeAgo(item.published_at, lang)].join(' · ')}
            </p>
            <h2 className="m-0 text-xl leading-snug font-extrabold" dir="auto">
              {item.title}
            </h2>
            {item.summary && (
              <p className="m-0 text-[14px] leading-relaxed font-semibold text-muted" dir="auto">
                {item.summary}
              </p>
            )}
            {item.body && (
              <div className="text-[14px] leading-relaxed whitespace-pre-line" dir="auto">
                {item.body}
              </div>
            )}
            {item.link_url && (
              <a href={item.link_url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white text-[13px] font-bold">
                {t('news_source')} <ExternalLink aria-hidden size={15} />
              </a>
            )}
          </article>
        )}
        <div className="h-2" />
      </Page>
    </div>
  );
}

export default function BeritaPage() {
  const { id } = useParams();
  if (id) return <BeritaDetail id={id} />;
  return <BeritaList />;
}

function BeritaList() {
  const { t, lang } = useI18n();
  const [own, setOwn] = useState<ContentItem[] | null>(null);
  const [auto, setAuto] = useState<FeedNews[] | null | 'error'>(null);
  const [newsLang, setNewsLang] = useState<NewsLang>('en');

  useEffect(() => {
    fetchContent('berita', 20)
      .then(setOwn)
      .catch(() => setOwn([]));
  }, []);
  const loadAuto = () => {
    setAuto(null);
    fetchAutoNews(newsLang, lang)
      .then(setAuto)
      .catch(() => setAuto('error'));
  };
  useEffect(loadAuto, [newsLang, lang]);

  return (
    <div>
      <PageHeader title={t('news_title')} subtitle={t('news_sub')} />
      <Page>
        {own === null ? (
          <Skeleton rows={1} />
        ) : (
          own.length > 0 && (
            <section>
              <SectionTitle>{t('news_ours')}</SectionTitle>
              <div className="flex flex-col gap-3">
                {own.map((n, i) => (
                  <Link key={n.id} to={`/berita/${n.id}`} className="overflow-hidden rounded-[20px] border border-line bg-white">
                    {n.image_url && i === 0 && <img src={n.image_url} alt="" loading="lazy" className="aspect-[16/9] w-full bg-line object-cover" />}
                    <div className="flex gap-3 p-3.5">
                      {n.image_url && i > 0 && <img src={n.image_url} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-xl bg-line object-cover" />}
                      <div className="min-w-0 flex-1">
                        <p className="m-0 text-[11px] font-extrabold text-gold-deep">
                          {[n.source_name || 'Haramain Life', timeAgo(n.published_at, lang)].join(' · ')}
                          {!n.published && <span className="ml-1.5 text-live">{t('draft')}</span>}
                        </p>
                        <p className="m-0 mt-0.5 line-clamp-2 text-[15px] leading-snug font-extrabold" dir="auto">
                          {n.title}
                        </p>
                        {n.summary && (
                          <p className="m-0 mt-1 line-clamp-2 text-xs leading-snug text-muted" dir="auto">
                            {n.summary}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )
        )}

        <section>
          <SectionTitle>{t('news_media')}</SectionTitle>
          <div className="mb-3">
            <Chips<NewsLang>
              label={t('news_lang')}
              value={newsLang}
              onChange={setNewsLang}
              options={[
                { value: 'en', label: 'English' },
                { value: 'ar', label: 'العربية' },
              ]}
            />
          </div>
          {auto === null ? (
            <Skeleton rows={4} />
          ) : auto === 'error' || auto.length === 0 ? (
            <Card className="flex flex-col items-center gap-2.5 p-5 text-center">
              <Newspaper aria-hidden size={30} className="text-gold-deep" />
              <p className="m-0 text-[13px] text-muted">{t('content_error')}</p>
              <button type="button" onClick={loadAuto} className="min-h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-[13px] font-bold text-white">
                {t('retry')}
              </button>
            </Card>
          ) : (
            <Card className="divide-y divide-line-soft overflow-hidden">
              {auto.map((n) => (
                <a key={n.link} href={n.link} target="_blank" rel="noreferrer" className="flex items-start gap-3 p-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-pine">
                      {n.official && <span className="rounded bg-pine px-1.5 py-px text-[9px] font-extrabold text-white">{t('news_official')}</span>}
                      <bdi>{n.source}</bdi>
                      <span className="font-semibold text-muted">· {timeAgo(n.published, lang)}</span>
                    </span>
                    <span dir="auto" lang={newsLang} className="mt-0.5 line-clamp-3 block text-[13px] leading-snug font-bold">
                      {n.title}
                    </span>
                    {n.title_tr && (
                      <span className="mt-1.5 block border-l-2 border-gold pl-2 text-[12.5px] leading-snug text-muted">
                        <span className="mb-0.5 block text-[9.5px] font-extrabold tracking-wide text-gold-deep">{t('news_translation')}</span>
                        {n.title_tr}
                      </span>
                    )}
                  </span>
                  <ExternalLink aria-hidden size={15} className="mt-1 shrink-0 text-muted" />
                </a>
              ))}
            </Card>
          )}
          <p className="m-0 mt-2 text-[11px] leading-snug text-muted">
            {t('news_media_note')} {t('news_translation_note')}
          </p>
        </section>
        <div className="h-2" />
      </Page>
    </div>
  );
}
