import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import pkg from './package.json' with {type: 'json'};
import {SITE_URL} from './src/seo/pages';
import {sitemapPaths} from './src/seo/sitemap';
import {APP_SHELL, prerenderHtml, prerenderPaths} from './src/seo/prerender';
import fs from 'node:fs';

/** Buat sitemap.xml saat build dari daftar halaman publik (src/seo/sitemap.ts). */
function sitemap(): Plugin {
  return {
    name: 'haramain-sitemap',
    apply: 'build',
    generateBundle() {
      const urls = sitemapPaths().map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

/**
 * Prerender halaman publik: dist/<path>/index.html berisi judul, meta & isi pratinjau halaman itu
 * (lihat src/seo/prerender.ts). Vercel menyajikan berkas ini sebelum aturan rewrite ke index.html.
 */
function prerender(): Plugin {
  let outDir = 'dist';
  return {
    name: 'haramain-prerender',
    apply: 'build',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    writeBundle() {
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      // Cangkang aplikasi tanpa isi pratinjau untuk rute yang tidak di-prerender (rewrite di vercel.json),
      // karena index.html sendiri kini berisi pratinjau beranda.
      fs.writeFileSync(path.join(outDir, APP_SHELL), template);
      let n = 0;
      for (const p of prerenderPaths()) {
        const html = prerenderHtml(template, p);
        if (!html) continue;
        const dir = path.join(outDir, p);
        fs.mkdirSync(dir, {recursive: true});
        fs.writeFileSync(path.join(dir, 'index.html'), html);
        n++;
      }
      this.info(`prerender: ${n} halaman`);
    },
  };
}

/**
 * Tag verifikasi Google Search Console (metode "Tag HTML"). Isi variabel lingkungan
 * GOOGLE_SITE_VERIFICATION di Vercel dengan kode dari Search Console; bila kosong tidak ada tag.
 * Verifikasi lewat DNS (properti Domain) tidak memerlukan ini.
 */
function googleVerification(): Plugin {
  const code = (process.env.GOOGLE_SITE_VERIFICATION ?? '').trim();
  return {
    name: 'haramain-google-verification',
    transformIndexHtml(html) {
      if (!/^[\w-]{10,100}$/.test(code)) return html;
      return html.replace('</title>', `</title>\n    <meta name="google-site-verification" content="${code}" />`);
    },
  };
}

export default defineConfig(() => {
  return {
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    plugins: [
      react(),
      tailwindcss(),
      googleVerification(),
      sitemap(),
      prerender(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'logo.png', 'logo.webp', 'logo-96.webp', 'robots.txt'],
        manifest: {
          id: '/',
          name: 'Haramain Life',
          short_name: 'Haramain Life',
          description: 'Pendamping jamaah umroh & haji: live Makkah & Madinah, jadwal shalat Umm Al-Qura, imam & muadzin, peta gerbang, dan estimasi manasik.',
          theme_color: '#13261D',
          background_color: '#13261D',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          orientation: 'portrait-primary',
          categories: ['lifestyle', 'travel', 'utilities'],
          icons: [
            { src: '/icons/icon-192-v2.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/maskable-192-v3.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: '/icons/maskable-512-v3.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Cangkang aplikasi tanpa isi pratinjau beranda (dibuat plugin prerender)
          navigateFallback: '/app.html',
          // /struk/… = gambar struk roaming dari server (tautan lama di WA), bukan halaman aplikasi
          navigateFallbackDenylist: [/^\/api\//, /^\/struk\//],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json,xml,txt}'],
          globIgnores: ['*/**/index.html', 'assets/aistudio/**', '**/assets/aistudio/**', 'data/lokasi/**', 'data/places/**'],
          runtimeCaching: [
            {
              // Suara frasa Bahasa Arab (dibuat sekali di server, tidak berubah)
              urlPattern: ({ url }) => url.pathname === '/api/tts',
              handler: 'CacheFirst',
              options: {
                cacheName: 'arab-tts',
                expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              // Data wilayah (negara/provinsi/kota) dimuat saat formulir lokasi dibuka
              urlPattern: ({ url }) => url.pathname.startsWith('/data/lokasi/'),
              handler: 'StaleWhileRevalidate',
              options: { cacheName: 'lokasi-data', expiration: { maxEntries: 60 } },
            },
            {
              // Data Hotel & Kuliner (OpenStreetMap), dimuat saat halamannya dibuka
              urlPattern: ({ url }) => url.pathname.startsWith('/data/places/'),
              handler: 'StaleWhileRevalidate',
              options: { cacheName: 'places-data', expiration: { maxEntries: 8 }, cacheableResponse: { statuses: [200] } },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'map-tiles-cache',
                expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/api\.open-meteo\.com\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'weather-api-cache',
                networkTimeoutSeconds: 6,
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/i\.ytimg\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'youtube-thumbnails',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 7 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // Berita & video kajian: utamakan jaringan, simpan salinan untuk dibuka luring
              urlPattern: ({ url }) => url.origin === self.location.origin && /^\/api\/(news|videos|murottal|imam-schedule|muadzin-schedule)/.test(url.pathname),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'konten-api-cache',
                networkTimeoutSeconds: 8,
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 3 },
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              // Teks Al-Qur'an & terjemahan per halaman: simpan agar bisa dibaca luring
              urlPattern: /^https:\/\/api\.alquran\.cloud\/v1\/page\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'quran-pages',
                expiration: { maxEntries: 1300, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // Poster fawaid & gambar berita di Supabase Storage
              urlPattern: /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/konten\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'konten-gambar',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? { ignored: ['**/*'] } : {},
    },
  };
});
