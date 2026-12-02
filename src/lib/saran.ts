/** Saran pengembangan aplikasi: dikirim dari Profil, dikelola di dasbor admin. */
import { supabase } from './supabase';

export type SaranCategory = 'fitur' | 'perbaikan' | 'tampilan' | 'konten' | 'lainnya';
export type SaranStatus = 'baru' | 'dibaca' | 'diproses' | 'selesai';
export const SARAN_CATEGORIES: SaranCategory[] = ['fitur', 'perbaikan', 'tampilan', 'konten', 'lainnya'];
export const SARAN_STATUSES: SaranStatus[] = ['baru', 'dibaca', 'diproses', 'selesai'];

export interface Saran {
  id: string;
  user_id: string | null;
  name: string | null;
  contact: string | null;
  category: SaranCategory;
  rating: number | null;
  message: string;
  app_version: string | null;
  device: string | null;
  status: SaranStatus;
  admin_note: string | null;
  created_at: string;
}

export interface SaranInput {
  name?: string;
  contact?: string;
  category: SaranCategory;
  rating?: number | null;
  message: string;
}

function deviceLabel(): string {
  const ua = navigator.userAgent;
  const os = /Android [\d.]+/.exec(ua)?.[0] ?? (/iPhone|iPad/.test(ua) ? `iOS ${/OS ([\d_]+)/.exec(ua)?.[1]?.replace(/_/g, '.') ?? ''}`.trim() : /Windows|Mac OS X|Linux/.exec(ua)?.[0] ?? '');
  const br = /(Edg|SamsungBrowser|Firefox|Chrome|Safari)\/[\d]+/.exec(ua)?.[0] ?? '';
  const pwa = window.matchMedia?.('(display-mode: standalone)').matches ? ' · PWA' : '';
  return `${os} · ${br}${pwa}`.slice(0, 200);
}

/** Kirim saran. Mengembalikan pesan galat atau null bila berhasil. */
export async function submitSaran(input: SaranInput, userId: string | null): Promise<string | null> {
  const { error } = await supabase.from('saran').insert({
    user_id: userId,
    name: input.name?.trim().slice(0, 100) || null,
    contact: input.contact?.trim().slice(0, 120) || null,
    category: input.category,
    rating: input.rating ?? null,
    message: input.message.trim().slice(0, 2000),
    app_version: __APP_VERSION__,
    device: deviceLabel(),
  });
  if (!error) return null;
  if (error.message.includes('Batas saran') || error.message.includes('Terlalu banyak')) return 'limit';
  return error.message;
}

const COLS = 'id,user_id,name,contact,category,rating,message,app_version,device,status,admin_note,created_at';

export async function fetchSaran(status: SaranStatus | 'semua'): Promise<Saran[]> {
  let q = supabase.from('saran').select(COLS).order('created_at', { ascending: false }).limit(200);
  if (status !== 'semua') q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Saran[];
}

export async function countSaranBaru(): Promise<number> {
  const { count, error } = await supabase.from('saran').select('id', { count: 'exact', head: true }).eq('status', 'baru');
  if (error) return 0;
  return count ?? 0;
}

export async function updateSaran(id: string, fields: Partial<Pick<Saran, 'status' | 'admin_note'>>): Promise<void> {
  const { error } = await supabase.from('saran').update(fields).eq('id', id);
  if (error) throw error;
}

export async function deleteSaran(id: string): Promise<void> {
  const { error } = await supabase.from('saran').delete().eq('id', id);
  if (error) throw error;
}
