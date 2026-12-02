import { useEffect, useState } from 'react';
import { Download, Images, Share2, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { fetchContent, timeAgo, type ContentItem } from '../lib/content';
import { PageHeader } from '../components/PageHeader';
import { Card, Chips, Page } from '../components/ui';

type CityFilter = 'all' | 'makkah' | 'madinah';

function PosterViewer({ item, onClose }: { item: ContentItem; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const share = async () => {
    const text = [item.title, item.scholar].filter(Boolean).join(' — ');
    const url = `${location.origin}/fawaid#${item.id}`;
    try {
      if (navigator.share) await navigator.share({ title: item.title, text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setMsg(t('copied'));
      }
    } catch {
      /* dibatalkan */
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="mx-auto flex w-full max-w-[480px] items-center justify-end gap-2 p-3">
        <button type="button" onClick={share} aria-label={t('share')} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white">
          <Share2 aria-hidden size={20} />
        </button>
        <a href={item.image_url ?? '#'} download target="_blank" rel="noreferrer" aria-label={t('download')} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white">
          <Download aria-hidden size={20} />
        </a>
        <button type="button" onClick={onClose} aria-label={t('close')} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white">
          <X aria-hidden size={22} />
        </button>
      </div>
      <div className="mx-auto flex min-h-0 w-full max-w-[480px] flex-1 items-center justify-center px-3">
        <img src={item.image_url ?? ''} alt={item.title} className="max-h-full max-w-full rounded-xl object-contain" />
      </div>
      <div className="mx-auto w-full max-w-[480px] p-4 pb-[max(16px,env(safe-area-inset-bottom))] text-white">
        <p className="m-0 text-[15px] font-extrabold" dir="auto">
          {item.title}
        </p>
        <p className="m-0 mt-0.5 text-xs text-white/70">
          {[item.scholar, item.city && t(item.city), timeAgo(item.published_at, lang)].filter(Boolean).join(' · ')}
        </p>
        {item.summary && (
          <p className="m-0 mt-2 max-h-28 overflow-y-auto text-[13px] leading-snug whitespace-pre-line text-white/90" dir="auto">
            {item.summary}
          </p>
        )}
        {msg && <p className="m-0 mt-2 text-xs font-bold text-gold" role="status">{msg}</p>}
      </div>
    </div>
  );
}

export default function FawaidPage() {
  const { t } = useI18n();
  const [items, setItems] = useState<ContentItem[] | null | 'error'>(null);
  const [city, setCity] = useState<CityFilter>('all');
  const [open, setOpen] = useState<ContentItem | null>(null);

  const load = () => {
    setItems(null);
    fetchContent('fawaid', 90)
      .then((rows) => {
        setItems(rows);
        // Tautan berbagi /fawaid#id langsung membuka poster
        const id = location.hash.slice(1);
        const hit = id && rows.find((r) => r.id === id);
        if (hit) setOpen(hit);
      })
      .catch(() => setItems('error'));
  };
  useEffect(load, []);

  const list = Array.isArray(items) ? items.filter((i) => city === 'all' || i.city === city) : [];

  return (
    <div>
      <PageHeader title={t('fawaid_title')} subtitle={t('fawaid_sub')} />
      <Page>
        <Chips<CityFilter>
          label={t('choose_city')}
          value={city}
          onChange={setCity}
          options={[
            { value: 'all', label: t('kajian_all_days') },
            { value: 'makkah', label: t('haram') },
            { value: 'madinah', label: t('nabawi') },
          ]}
        />

        {items === null ? (
          <div className="grid grid-cols-2 gap-3" role="status" aria-label={t('loading')}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-line" />
            ))}
          </div>
        ) : items === 'error' ? (
          <Card className="flex flex-col items-center gap-2.5 p-5 text-center">
            <p className="m-0 text-[13px] text-muted">{t('content_error')}</p>
            <button type="button" onClick={load} className="min-h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-[13px] font-bold text-white">
              {t('retry')}
            </button>
          </Card>
        ) : list.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 p-6 text-center">
            <Images aria-hidden size={34} className="text-gold-deep" />
            <p className="m-0 text-sm font-extrabold">{t('fawaid_empty')}</p>
            <p className="m-0 text-xs text-muted">{t('fawaid_empty_sub')}</p>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {list.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOpen(f)}
                className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-white p-0 text-left text-ink"
              >
                <img src={f.image_url ?? ''} alt="" loading="lazy" className="aspect-[4/5] w-full bg-line object-cover" />
                <span className="flex flex-col gap-0.5 p-2.5">
                  <span className="line-clamp-2 text-xs leading-snug font-extrabold" dir="auto">
                    {f.title}
                  </span>
                  {f.scholar && (
                    <span className="truncate text-[10px] text-muted" dir="auto">
                      {f.scholar}
                    </span>
                  )}
                  {!f.published && <span className="text-[10px] font-extrabold text-live">{t('draft')}</span>}
                </span>
              </button>
            ))}
          </div>
        )}
        <div className="h-2" />
      </Page>
      {open && <PosterViewer item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
