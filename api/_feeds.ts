/**
 * Pengurai feed RSS/Atom tanpa dependensi (dipakai fungsi Edge /api/*).
 * Berkas berawalan "_" tidak dijadikan rute oleh Vercel.
 */

export interface FeedVideo {
  id: string;
  title: string;
  published: string;
  channel: string;
  handle: string;
}

export interface FeedNews {
  title: string;
  link: string;
  published: string;
  source: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n.toLowerCase()] ?? m)
    .trim();
}

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? decodeXml(m[1]) : '';
}

/** Feed Atom YouTube: https://www.youtube.com/feeds/videos.xml?channel_id=UC… */
export function parseYouTubeFeed(xml: string, handle: string): FeedVideo[] {
  const channel = tag(xml.split('<entry>')[0] ?? '', 'title');
  const out: FeedVideo[] = [];
  for (const part of xml.split('<entry>').slice(1)) {
    const id = tag(part, 'yt:videoId');
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue;
    out.push({ id, title: tag(part, 'title'), published: tag(part, 'published'), channel, handle });
  }
  return out;
}

/** Cari ID kanal (UC…) dari HTML halaman kanal YouTube. */
export function findChannelId(html: string): string | null {
  const patterns = [
    /feeds\/videos\.xml\?channel_id=(UC[\w-]{22})/,
    /"externalId":"(UC[\w-]{22})"/,
    /<meta itemprop="identifier" content="(UC[\w-]{22})"/,
    /"channelId":"(UC[\w-]{22})"/,
  ];
  for (const p of patterns) {
    const m = html.match(p);
    if (m) return m[1];
  }
  return null;
}

/** RSS 2.0 (Google News). */
export function parseRss(xml: string): FeedNews[] {
  const out: FeedNews[] = [];
  for (const part of xml.split('<item>').slice(1)) {
    const block = part.split('</item>')[0];
    const source = tag(block, 'source');
    let title = tag(block, 'title');
    // Judul Google News berakhiran " - Nama Media"
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3));
    const link = tag(block, 'link');
    const date = tag(block, 'pubDate');
    if (!title || !/^https:\/\//.test(link)) continue;
    out.push({ title, link, published: date ? new Date(date).toISOString() : '', source });
  }
  return out;
}

/**
 * Terjemahkan banyak teks sekaligus lewat layanan Google Translate tanpa kunci (client=gtx).
 * Mengembalikan array sepanjang input; teks yang gagal diterjemahkan bernilai null.
 */
export async function translateMany(texts: string[], to: string): Promise<(string | null)[]> {
  if (!texts.length) return [];
  // Penanda unik per baris agar hasil bisa dipecah kembali dengan aman
  const SEP = '\n⁂\n';
  const joined = texts.map((t) => t.replace(/\s+/g, ' ').trim()).join(SEP);
  try {
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(to)}&dt=t`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8', 'user-agent': 'Mozilla/5.0' },
      body: new URLSearchParams({ q: joined }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as [Array<[string, string]>?];
    const out = (data[0] ?? []).map((seg) => seg[0] ?? '').join('');
    const parts = out.split(/\s*⁂\s*/).map((s) => s.trim());
    if (parts.length !== texts.length) return texts.map(() => null);
    return parts.map((p, i) => (p && p !== texts[i] ? p : null));
  } catch {
    return texts.map(() => null);
  }
}
