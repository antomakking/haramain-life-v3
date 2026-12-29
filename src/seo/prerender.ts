/**
 * Prerender halaman publik saat build (dipanggil plugin di vite.config.ts, tidak masuk bundel).
 *
 * Untuk setiap URL di sitemap dibuat dist/<path>/index.html: salinan index.html dengan judul,
 * deskripsi, canonical & Open Graph halaman itu, plus isi halaman dalam HTML biasa di #root.
 * Robot (Google, WhatsApp, Facebook) langsung membaca isinya tanpa JavaScript; di browser,
 * React mengganti isi #root dengan aplikasi seperti biasa.
 *
 * Isi yang ditulis di sini SAMA dengan yang dilihat tamu tanpa login (lihat PREVIEW),
 * bukan isi lengkap anggota.
 */
import { PANDUAN, type Ibadah } from '../data/belajar';
import { DOA_CATEGORIES } from '../data/doaDzikir';
import { PANDUAN_LIST, type PBlock, type Panduan } from '../data/panduan';
import { CITY_HISTORY, type Block } from '../data/sejarahKota';
import { SIRAH, type HistoryBook } from '../data/sirah';
import { ZIYARAH } from '../data/ziyarah';
import { ZCITY_NAME, type ZCity } from '../lib/zcity';
import { PREVIEW, babMeta, doaCategoryMeta, ziyarahMeta, type DetailMeta } from './detail';
import { DEFAULT_IMAGE, PUBLIC_PATHS, SITE_NAME, SITE_URL, fullTitle, metaForPath } from './pages';
import { sitemapPaths } from './sitemap';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ar = (s: string) => `<p class="ar" dir="rtl" lang="ar">${esc(s)}</p>`;
const p = (s: string) => `<p>${esc(s)}</p>`;
const a = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`;

const CTA = `<p class="cta">${a('/masuk?tab=daftar', 'Daftar gratis')} untuk membaca isi lengkap, dalil, doa, dan semua fitur Haramain Life.</p>`;

const NAV = `<nav aria-label="Menu"><ul>${[
  ['/', 'Beranda'],
  ['/live/makkah', 'Live Makkah'],
  ['/jadwal-shalat', 'Jadwal Sholat'],
  ['/imam', 'Jadwal Imam'],
  ['/belajar/umrah', 'Tata Cara Umroh'],
  ['/panduan', 'Panduan Umroh'],
  ['/doa', 'Doa & Dzikir'],
  ['/ziyarah', 'Tempat Ziarah'],
  ['/sirah', 'Sirah Nabawiyah'],
  ['/roaming', 'Paket Roaming'],
]
  .map(([h, t]) => `<li>${a(h, t)}</li>`)
  .join('')}</ul></nav>`;

function block(b: Block): string {
  if (b.t === 'h') return `<h2>${esc(b.text)}</h2>`;
  if (b.t === 'p') return p(b.text);
  return `<blockquote>${b.arabic ? ar(b.arabic) : ''}${p(b.text)}<cite>${esc(b.ref)}</cite></blockquote>`;
}

function pblock(b: PBlock): string {
  if (b.t === 'h') return `<h2>${esc(b.text)}</h2>`;
  if (b.t === 'p') return p(b.text);
  if (b.t === 'note') return `<p class="cta">${esc(b.text)}</p>`;
  if (b.t === 'list') return `<ul>${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (b.t === 'steps') return `<ol>${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
  return `<section><h3>${esc(b.title)}</h3>${b.arabic ? ar(b.arabic) : ''}${b.latin ? `<p><i>${esc(b.latin)}</i></p>` : ''}${p(
    `Artinya: ${b.arti}`,
  )}<cite>${esc(b.ref)}</cite></section>`;
}

/** JSON-LD Article + FAQPage untuk artikel panduan. */
function panduanLd(g: Panduan): string {
  const url = `${SITE_URL}/panduan/${g.slug}`;
  const org = { '@type': 'Organization', name: SITE_NAME, url: SITE_URL };
  const graph: object[] = [
    {
      '@type': 'Article',
      headline: g.h1,
      description: g.description,
      inLanguage: 'id-ID',
      datePublished: g.updated,
      dateModified: g.updated,
      mainEntityOfPage: url,
      image: DEFAULT_IMAGE,
      author: org,
      publisher: org,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Panduan', item: `${SITE_URL}/panduan` },
        { '@type': 'ListItem', position: 3, name: g.h1, item: url },
      ],
    },
  ];
  if (g.faq.length)
    graph.push({
      '@type': 'FAQPage',
      mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function bookToc(h: HistoryBook, base: string): string {
  return `<h1>${esc(h.title)}</h1>${ar(h.arabic)}${p(h.intro)}<ol>${h.babs
    .map((b) => `<li>${a(`${base}/${b.id}`, b.title)}: ${esc(b.subtitle)}</li>`)
    .join('')}</ol>`;
}

function bookBab(h: HistoryBook, base: string, babId: string): string | null {
  const i = h.babs.findIndex((b) => b.id === babId);
  if (i < 0) return null;
  const bab = h.babs[i];
  const prev = h.babs[i - 1];
  const next = h.babs[i + 1];
  return [
    `<p class="kicker">${a(base, h.title)} · Bagian ${i + 1} dari ${h.babs.length}</p>`,
    `<h1>${esc(bab.title)}</h1>`,
    p(`${bab.subtitle} · ${bab.period}`),
    ...bab.blocks.slice(0, PREVIEW.babBlocks(bab.blocks.length)).map(block),
    CTA,
    `<p>${prev ? `Sebelumnya: ${a(`${base}/${prev.id}`, prev.title)}` : ''}${prev && next ? ' · ' : ''}${
      next ? `Selanjutnya: ${a(`${base}/${next.id}`, next.title)}` : ''
    }</p>`,
  ].join('');
}

/** Isi HTML & meta untuk satu path; null bila path bukan halaman publik yang dikenal. */
export function renderPath(path: string): { meta: DetailMeta; body: string; head?: string } | null {
  const seg = path.split('/').filter(Boolean);
  const base = metaForPath(path);
  const simple = (body: string, meta: DetailMeta = base) => ({ meta, body });

  // Beranda: nama situs, ringkasan & daftar menu utama, agar Google mengenali nama
  // "Haramain Life" dan halaman pentingnya (bahan sitelink) tanpa menjalankan JavaScript.
  if (path === '/') {
    const menu = PUBLIC_PATHS.filter((x) => x !== '/' && x !== '/privasi');
    return simple(
      [
        `<h1>${esc(SITE_NAME)}</h1>`,
        p('Pendamping ibadah jamaah umroh dan haji di Makkah dan Madinah.'),
        p(base.description),
        `<h2>Menu utama</h2><ul>${menu
          .map((x) => {
            const m = metaForPath(x);
            return `<li>${a(x, m.title.split(':')[0])}: ${esc(m.description)}</li>`;
          })
          .join('')}</ul>`,
      ].join(''),
    );
  }

  // /panduan[/:slug]: artikel terbuka penuh
  if (seg[0] === 'panduan') {
    if (!seg[1])
      return simple(
        `<h1>${esc(base.title)}</h1>${p(base.description)}<ul>${PANDUAN_LIST.map(
          (g) => `<li>${a(`/panduan/${g.slug}`, g.h1)}: ${esc(g.description)}</li>`,
        ).join('')}</ul>`,
      );
    const g = PANDUAN_LIST.find((x) => x.slug === seg[1]);
    if (!g) return null;
    return {
      meta: { title: g.title, description: g.description },
      head: panduanLd(g),
      body: [
        `<p class="kicker">${a('/panduan', 'Panduan')} · Diperbarui ${esc(g.updated)}</p>`,
        `<article><h1>${esc(g.h1)}</h1>`,
        p(g.intro),
        ...g.blocks.map(pblock),
        g.faq.length
          ? `<h2>Pertanyaan yang sering ditanyakan</h2>${g.faq.map((f) => `<h3>${esc(f.q)}</h3>${p(f.a)}`).join('')}`
          : '',
        g.related.length ? `<h2>Buka di Haramain Life</h2><ul>${g.related.map((r) => `<li>${a(r.to, r.label)}</li>`).join('')}</ul>` : '',
        '</article>',
        `<h2>Panduan lain</h2><ul>${PANDUAN_LIST.filter((x) => x !== g)
          .map((x) => `<li>${a(`/panduan/${x.slug}`, x.h1)}</li>`)
          .join('')}</ul>`,
      ].join(''),
    };
  }

  // /ziyarah/sejarah/:city[/:bab]
  if (seg[0] === 'ziyarah' && seg[1] === 'sejarah' && seg[2] in CITY_HISTORY) {
    const h = CITY_HISTORY[seg[2] as ZCity];
    const root = `/ziyarah/sejarah/${seg[2]}`;
    if (!seg[3]) return simple(bookToc(h, root), babMeta(h));
    const body = bookBab(h, root, seg[3]);
    return body ? simple(body, babMeta(h, h.babs.find((b) => b.id === seg[3]))) : null;
  }
  // /ziyarah/:id
  if (seg[0] === 'ziyarah' && seg.length === 2) {
    const z = ZIYARAH.find((x) => x.id === seg[1]);
    if (!z) return null;
    const others = ZIYARAH.filter((x) => x.city === z.city && x.id !== z.id);
    return simple(
      [
        `<p class="kicker">${a('/ziyarah', 'Tempat Ziyarah')} · ${esc(ZCITY_NAME[z.city])}</p>`,
        `<h1>${esc(z.name.id)}</h1>`,
        ar(z.arabic),
        p(z.summary.id),
        '<h2>Sejarah</h2>',
        ...z.history.map((x) => p(x.id)),
        CTA,
        `<h2>Tempat ziyarah lain di ${esc(ZCITY_NAME[z.city])}</h2><ul>${others
          .map((o) => `<li>${a(`/ziyarah/${o.id}`, o.name.id)}</li>`)
          .join('')}</ul>`,
      ].join(''),
      ziyarahMeta(z),
    );
  }
  // /ziyarah
  if (path === '/ziyarah') {
    const cities: ZCity[] = ['makkah', 'madinah', 'taif'];
    return simple(
      `<h1>${esc(base.title)}</h1>${p(base.description)}${cities
        .map(
          (c) =>
            `<h2>${esc(ZCITY_NAME[c])}</h2><ul>${ZIYARAH.filter((z) => z.city === c)
              .map((z) => `<li>${a(`/ziyarah/${z.id}`, z.name.id)}: ${esc(z.summary.id)}</li>`)
              .join('')}</ul><p>${a(`/ziyarah/sejarah/${c}`, `Sejarah Kota ${ZCITY_NAME[c]}`)}</p>`,
        )
        .join('')}`,
    );
  }
  // /sirah[/:bab]
  if (seg[0] === 'sirah') {
    if (!seg[1]) return simple(bookToc(SIRAH, '/sirah'), babMeta(SIRAH));
    const body = bookBab(SIRAH, '/sirah', seg[1]);
    return body ? simple(body, babMeta(SIRAH, SIRAH.babs.find((b) => b.id === seg[1]))) : null;
  }
  // /doa[/:cat]
  if (seg[0] === 'doa') {
    if (!seg[1])
      return simple(
        `<h1>${esc(base.title)}</h1>${p(base.description)}<ul>${DOA_CATEGORIES.map(
          (c) => `<li>${a(`/doa/${c.id}`, c.title)}: ${esc(c.desc)} (${c.items.length} bacaan)</li>`,
        ).join('')}</ul>`,
      );
    const c = DOA_CATEGORIES.find((x) => x.id === seg[1]);
    if (!c) return null;
    return simple(
      [
        `<p class="kicker">${a('/doa', 'Dzikir & Doa')}</p>`,
        `<h1>${esc(c.title)}</h1>`,
        p(c.desc),
        ...c.items.slice(0, PREVIEW.doaItems).map(
          (d) =>
            `<section><h2>${esc(d.title)}</h2>${d.arabic ? ar(d.arabic) : ''}${d.latin ? `<p><i>${esc(d.latin)}</i></p>` : ''}${p(
              `Artinya: ${d.arti}`,
            )}<cite>${esc(d.ref)}</cite></section>`,
        ),
        CTA,
      ].join(''),
      doaCategoryMeta(c),
    );
  }
  // /belajar/:jenis
  if (seg[0] === 'belajar' && (seg[1] === 'umrah' || seg[1] === 'haji')) {
    const g = PANDUAN[seg[1] as Ibadah];
    return simple(
      [
        `<h1>${esc(g.title.id)}</h1>`,
        p(g.intro.id),
        `<ol>${g.steps
          .map(
            (s, i) =>
              `<li><h2>${esc(s.title.id)}</h2>${p(s.summary.id)}${
                i < PREVIEW.belajarSteps ? `<ul>${s.points.map((x) => `<li>${esc(x.id)}</li>`).join('')}</ul>` : ''
              }</li>`,
          )
          .join('')}</ol>`,
        `<h2>Rukun</h2><ol>${g.rukun.map((r) => `<li>${esc(r.id)}</li>`).join('')}</ol>`,
        `<h2>Wajib</h2><ol>${g.wajib.map((r) => `<li>${esc(r.id)}</li>`).join('')}</ol>`,
        CTA,
      ].join(''),
    );
  }
  // /imam: jadwal berubah setiap hari (diambil langsung di browser), jadi yang ditulis di sini penjelasannya
  if (path === '/imam')
    return simple(
      [
        `<h1>${esc(base.title)}</h1>`,
        p(base.description),
        '<h2>Yang ditampilkan</h2>',
        `<ul>${[
          'Imam sholat Subuh, Dzuhur, Ashar, Maghrib, dan Isya hari ini di Masjidil Haram (Makkah)',
          'Imam sholat fardhu hari ini di Masjid Nabawi (Madinah)',
          'Imam berikutnya sesuai waktu sholat terdekat (waktu Makkah)',
          'Muadzin yang bertugas hari ini',
          'Khatib dan imam sholat Jumat',
        ]
          .map((x) => `<li>${esc(x)}</li>`)
          .join('')}</ul>`,
        p('Jadwal diperbarui otomatis setiap hari dari kanal Telegram Haramain Sharif Updates.'),
        `<p>${a('/jadwal-shalat', 'Jadwal sholat Masjidil Haram & Masjid Nabawi hari ini')} · ${a('/live/makkah', 'Live Makkah 24 jam')}</p>`,
      ].join(''),
    );
  // Halaman tetap lain: judul & deskripsi
  if (base.noindex) return null;
  return simple(`<h1>${esc(base.title)}</h1>${p(base.description)}`);
}

const STYLE = `<style>.hl-pre{max-width:480px;margin:0 auto;padding:20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#13261D;line-height:1.6;font-size:15px}.hl-pre h1{font-size:24px;line-height:1.25;margin:8px 0 12px}.hl-pre h2{font-size:17px;margin:18px 0 6px}.hl-pre a{color:#1f4231}.hl-pre .ar{font-family:'Amiri',serif;font-size:22px;color:#9a7420}.hl-pre .kicker{font-size:12px;font-weight:700;margin:0}.hl-pre blockquote{margin:12px 0;padding:10px 12px;border-left:4px solid #E2B24C;background:#F4F1EA}.hl-pre cite{display:block;font-size:12px;font-weight:700;color:#9a7420}.hl-pre nav ul{display:flex;flex-wrap:wrap;gap:6px 14px;padding:0;list-style:none;font-size:13px}.hl-pre .cta{margin:18px 0;padding:12px;border:1px solid #E2B24C;border-radius:14px;background:#fff}</style>`;

/** Ganti nilai atribut content/href pada tag yang cocok. */
function setAttr(html: string, tagRe: RegExp, attr: string, value: string): string {
  return html.replace(tagRe, (tag) => tag.replace(new RegExp(`${attr}="[^"]*"`), `${attr}="${esc(value)}"`));
}

/** HTML lengkap untuk satu path dari index.html hasil build. */
export function prerenderHtml(template: string, path: string): string | null {
  const r = renderPath(path);
  if (!r) return null;
  const title = fullTitle(r.meta.title);
  const url = SITE_URL + path;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = setAttr(html, /<meta name="description"[^>]*>/, 'content', r.meta.description);
  html = setAttr(html, /<link rel="canonical"[^>]*>/, 'href', url);
  html = setAttr(html, /<meta property="og:url"[^>]*>/, 'content', url);
  html = setAttr(html, /<meta property="og:title"[^>]*>/, 'content', title);
  html = setAttr(html, /<meta property="og:description"[^>]*>/, 'content', r.meta.description);
  html = setAttr(html, /<meta name="twitter:title"[^>]*>/, 'content', title);
  html = setAttr(html, /<meta name="twitter:description"[^>]*>/, 'content', r.meta.description);
  // Data terstruktur beranda (nama situs, logo, FAQ, video live, dst.) hanya untuk beranda
  if (path !== '/') html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
  html = html.replace('</head>', `${STYLE}${r.head ?? ''}</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root"><main class="hl-pre">${r.body}${NAV}</main></div>`);
  return html;
}

/**
 * Semua halaman yang di-prerender, termasuk beranda (ditulis ke index.html). Salinan bersih
 * index.html disimpan sebagai app.html untuk rute lain yang tidak di-prerender (lihat vercel.json).
 */
export const prerenderPaths = () => sitemapPaths();

/** Nama berkas cangkang aplikasi tanpa isi pratinjau, tujuan rewrite rute lain. */
export const APP_SHELL = 'app.html';
