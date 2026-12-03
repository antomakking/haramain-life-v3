import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useI18n } from '../i18n';

export interface SheetVideo {
  id: string;
  title: string;
  channel?: string;
}

/** Jendela pemutar YouTube di tengah layar untuk satu video. */
export function VideoSheet({ video, onClose, hideYoutubeLink = false }: { video: SheetVideo | null; onClose: () => void; hideYoutubeLink?: boolean }) {
  const { t } = useI18n();

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [video, onClose]);

  if (!video) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div role="dialog" aria-modal="true" aria-label={video.title} onClick={(e) => e.stopPropagation()} className="w-full max-w-[560px] rounded-[26px] bg-ink p-3.5 shadow-2xl">
        <div className="mb-3 flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p dir="auto" className="m-0 line-clamp-2 text-sm leading-snug font-extrabold text-white">
              {video.title}
            </p>
            {video.channel && (
              <p dir="auto" className="m-0 mt-0.5 truncate text-xs text-sub">
                {video.channel}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        <div className="aspect-video overflow-hidden rounded-2xl bg-black">
          <iframe
            key={video.id}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
        {!hideYoutubeLink && (
          <a
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ink-edge text-[13px] font-bold text-white"
          >
            {t('open_youtube')} <ExternalLink aria-hidden size={15} />
          </a>
        )}
      </div>
    </div>
  );
}
