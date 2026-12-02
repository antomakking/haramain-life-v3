/** Pemuat YouTube IFrame API (sekali saja) untuk mendeteksi video yang gagal diputar. */
interface YTPlayer {
  destroy: () => void;
}
interface YTNamespace {
  Player: new (
    el: HTMLIFrameElement,
    opts: { events: { onError?: (e: { data: number }) => void; onReady?: () => void } },
  ) => YTPlayer;
}
type W = Window & { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void };

let loading: Promise<YTNamespace> | null = null;

export function loadYouTubeApi(): Promise<YTNamespace> {
  const w = window as W;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const prev = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        prev?.();
        if (w.YT) resolve(w.YT);
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => {
        loading = null;
        reject(new Error('YouTube API gagal dimuat'));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}

export type LiveSource = { kind: 'video'; id: string } | { kind: 'channel'; id: string };

/**
 * URL embed. Peramban hanya mengizinkan putar otomatis tanpa ketukan bila suara dimatikan,
 * jadi saat halaman dibuka video diputar senyap (mute=1); penonton mengetuk ikon speaker untuk suara.
 */
export function embedUrl(src: LiveSource, muted = false): string {
  const params = `autoplay=1${muted ? '&mute=1' : ''}&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  return src.kind === 'video'
    ? `https://www.youtube.com/embed/${src.id}?${params}`
    : `https://www.youtube.com/embed/live_stream?channel=${src.id}&${params}`;
}
