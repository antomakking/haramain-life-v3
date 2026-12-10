import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { DEFAULT_IMAGE, SITE_URL, fullTitle, metaForPath, normalizePath } from '../seo/pages';

/** Pasang atau ganti isi sebuah tag <meta>/<link> di <head>. */
function setTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const meta = (key: 'name' | 'property', name: string, content: string) =>
  setTag(
    `meta[${key}="${name}"]`,
    () => {
      const m = document.createElement('meta');
      m.setAttribute(key, name);
      return m;
    },
    'content',
    content,
  );

const ROBOTS_INDEX = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

/**
 * Perbarui judul, deskripsi, canonical, Open Graph & robots setiap pindah halaman,
 * agar setiap halaman tampil berbeda di Google dan di pratinjau tautan.
 */
export function SeoManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = metaForPath(pathname);
    const url = SITE_URL + normalizePath(pathname);
    const title = fullTitle(m.title);
    const robots = m.noindex ? 'noindex, follow' : ROBOTS_INDEX;

    document.title = title;
    meta('name', 'description', m.description);
    meta('name', 'robots', robots);
    meta('name', 'googlebot', robots);
    setTag(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement('link');
        l.setAttribute('rel', 'canonical');
        return l;
      },
      'href',
      url,
    );
    meta('property', 'og:url', url);
    meta('property', 'og:title', title);
    meta('property', 'og:description', m.description);
    meta('property', 'og:image', DEFAULT_IMAGE);
    meta('name', 'twitter:title', title);
    meta('name', 'twitter:description', m.description);
    meta('name', 'twitter:image', DEFAULT_IMAGE);
  }, [pathname]);
  return null;
}
