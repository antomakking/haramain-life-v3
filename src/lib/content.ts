/** Konten Berita, Fawaid & Video: dari Supabase (admin) dan fungsi server /api. */
import { VIDEO_CHANNELS, isIndonesianTitle } from '../data/videoChannels';
import { supabase } from './supabase';

export type ContentKind = 'berita' | 'fawaid' | 'video';

export interface ContentItem {
  id: string;
  kind: ContentKind;
  title: string;
  summary: string | null;
  body: string | null;
  image_url: string | null;
  image_path: string | null;
  link_url: string | null;
  youtube_id: string | null;
  scholar: string | null;
  city: 'makkah' | 'madinah' | null;
  source_name: string | null;
  published: boolean;
  published_at: string;
  created_at: string;
}

export type ContentInput = Partial<Omit<ContentItem, 'id' | 'created_at'>> & { kind: ContentKind; title: string };

const COLS = 'id,kind,title,summary,body,image_url,image_path,link_url,youtube_id,scholar,city,source_name,published,published_at,created_at';

/** Konten yang terbit (admin juga melihat draf karena RLS). */
export async function fetchContent(kind: ContentKind, limit = 60): Promise<ContentItem[]> {
  const { data, error } = await supabase
    .from('content_items')
    .select(COLS)
    .eq('kind', kind)
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as ContentItem[];
}

export async function fetchContentById(id: string): Promise<ContentItem | null> {
  const { data, error } = await supabase.from('content_items').select(COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as ContentItem | null) ?? null;
}

export async function saveContent(input: ContentInput, id?: string): Promise<void> {
  const { error } = id
    ? await supabase.from('content_items').update(input).eq('id', id)
    : await supabase.from('content_items').insert(input);
  if (error) throw error;
}

export async function deleteContent(item: ContentItem): Promise<void> {
  const { error } = await supabase.from('content_items').delete().eq('id', item.id);
  if (error) throw error;
  if (item.image_path) await supabase.storage.from('konten').remove([item.image_path]);
}

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Unggah gambar ke bucket publik "konten". */
export async function uploadImage(file: File, folder: ContentKind): Promise<{ path: string; url: string }> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error('Format gambar harus JPG, PNG, atau WEBP.');
  if (file.size > MAX_BYTES) throw new Error('Ukuran gambar maksimal 5 MB.');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('konten').upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (error) throw error;
  const { data } = supabase.storage.from('konten').getPublicUrl(path);
  return { path, url: data.publicUrl };
}

/** Ambil ID video dari tautan YouTube (watch, youtu.be, live, shorts, embed) atau ID langsung. */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)youtube-nocookie\.com$/.test(u.hostname)) return null;
    const v = u.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    const m = u.pathname.match(/^\/(?:live\/|shorts\/|embed\/)?([A-Za-z0-9_-]{11})(?:\/|$)/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

// ───────────── Fungsi server ─────────────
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
  official?: boolean;
  /** Terjemahan judul (otomatis), null bila tidak tersedia. */
  title_tr?: string | null;
}

export type NewsLang = 'en' | 'ar';

export async function fetchChannelVideos(handles: string[]): Promise<FeedVideo[]> {
  const res = await fetch(`/api/videos?h=${encodeURIComponent(handles.join(','))}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { videos?: FeedVideo[] };
  // Kanal khutbah multibahasa: hanya video berbahasa Indonesia
  const idOnly = new Set(VIDEO_CHANNELS.filter((c) => c.onlyIndonesian).map((c) => c.handle.toLowerCase()));
  return (json.videos ?? []).filter((v) => !idOnly.has(v.handle.toLowerCase()) || isIndonesianTitle(v.title));
}

export async function fetchAutoNews(lang: NewsLang, to: string): Promise<FeedNews[]> {
  const key = `haramain_news_${lang}_${to === 'en' ? 'en' : 'id'}`;
  try {
    const res = await fetch(`/api/news?lang=${lang}&to=${to === 'en' ? 'en' : 'id'}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = ((await res.json()) as { items?: FeedNews[] }).items ?? [];
    if (items.length) {
      try {
        localStorage.setItem(key, JSON.stringify(items));
      } catch {
        /* penyimpanan penuh/tidak tersedia */
      }
      return items;
    }
    throw new Error('kosong');
  } catch (e) {
    // Sumber berita sedang menolak/terputus → tampilkan daftar terakhir yang berhasil
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]') as FeedNews[];
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {
      /* abaikan */
    }
    throw e;
  }
}

/** "3 jam lalu" / "2 hari lalu" / tanggal. */
export function timeAgo(iso: string, lang: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang === 'en' ? 'en' : 'id', { numeric: 'auto' });
  if (diff < 3600) return rtf.format(-Math.max(1, Math.round(diff / 60)), 'minute');
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), 'hour');
  if (diff < 86400 * 7) return rtf.format(-Math.round(diff / 86400), 'day');
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
