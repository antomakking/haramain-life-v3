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

/** Terapkan judul, deskripsi, canonical, Open Graph & robots untuk sebuah path. */
function apply(pathname: string, title: string, description: string, noindex = false) {
  const url = SITE_URL + normalizePath(pathname);
  const full = fullTitle(title);
  const robots = noindex ? 'noindex, follow' : ROBOTS_INDEX;
  document.title = full;
  meta('name', 'description', description);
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
  meta('property', 'og:title', full);
  meta('property', 'og:description', description);
  meta('property', 'og:image', DEFAULT_IMAGE);
  meta('name', 'twitter:title', full);
  meta('name', 'twitter:description', description);
  meta('name', 'twitter:image', DEFAULT_IMAGE);
}

/**
 * Perbarui judul, deskripsi, canonical, Open Graph & robots setiap pindah halaman,
 * agar setiap halaman tampil berbeda di Google dan di pratinjau tautan.
 */
export function SeoManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = metaForPath(pathname);
    apply(pathname, m.title, m.description, m.noindex);
  }, [pathname]);
  return null;
}

/** Pemendek deskripsi agar muat di hasil pencarian (±160 karakter). */
export function clip(text: string, max = 158): string {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 80)).replace(/[,;:.\s]+$/, '') + '…';
}

/**
 * Judul & deskripsi khusus halaman detail (mis. satu tempat ziyarah), menimpa nilai dari
 * SeoManager. SeoManager dirender sebelum <Routes>, jadi efeknya berjalan lebih dulu dan nilai ini yang terpakai.
 */
export function useSeo(title: string | undefined, description: string | undefined) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!title || !description) return;
    apply(pathname, title, clip(description));
  }, [pathname, title, description]);
}
