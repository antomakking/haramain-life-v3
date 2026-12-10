/**
 * Daftar URL untuk sitemap.xml, dipakai plugin di vite.config.ts saat build
 * (tidak masuk bundel aplikasi). Hanya halaman yang terbuka tanpa login.
 */
import { PANDUAN_LIST } from '../data/panduan';
import { DOA_CATEGORIES } from '../data/doaDzikir';
import { CITY_HISTORY } from '../data/sejarahKota';
import { SIRAH } from '../data/sirah';
import { ZIYARAH } from '../data/ziyarah';
import { PUBLIC_PATHS } from './pages';

export function sitemapPaths(): string[] {
  const paths = [...PUBLIC_PATHS];
  for (const g of PANDUAN_LIST) paths.push(`/panduan/${g.slug}`);
  for (const c of DOA_CATEGORIES) paths.push(`/doa/${c.id}`);
  for (const z of ZIYARAH) paths.push(`/ziyarah/${z.id}`);
  for (const b of SIRAH.babs) paths.push(`/sirah/${b.id}`);
  for (const [city, h] of Object.entries(CITY_HISTORY)) {
    paths.push(`/ziyarah/sejarah/${city}`);
    for (const b of h.babs) paths.push(`/ziyarah/sejarah/${city}/${b.id}`);
  }
  return [...new Set(paths)];
}
