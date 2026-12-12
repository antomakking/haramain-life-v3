import { supabase } from './supabase';
import type { AdminArea } from '../state/Auth';

export interface KeyCount {
  key: string;
  n: number;
}

export interface Dashboard {
  days: number;
  generated_at: string;
  totals: {
    views: number;
    visitors: number;
    new_visitors: number;
    all_visitors: number;
    users: number;
    new_users: number;
    standalone: number;
    today_views: number;
    today_visitors: number;
    journal_entries: number;
  };
  daily: { day: string; views: number; visitors: number }[];
  pages: { path: string; views: number; visitors: number }[];
  devices: KeyCount[];
  os: KeyCount[];
  browsers: KeyCount[];
  langs: KeyCount[];
  cities: KeyCount[];
  referrers: KeyCount[];
  events: KeyCount[];
  hours: { hour: number; n: number }[];
}

export async function fetchDashboard(days: number): Promise<Dashboard> {
  const { data, error } = await supabase.rpc('admin_dashboard', { p_days: days });
  if (error) throw error;
  return data as Dashboard;
}

export interface PageViewRow {
  id: number;
  visitor_id: string;
  user_id: string | null;
  path: string;
  referrer_host: string | null;
  created_at: string;
}

export interface EventRow {
  id: number;
  visitor_id: string;
  user_id: string | null;
  name: string;
  path: string | null;
  props: Record<string, unknown>;
  created_at: string;
}

export const LOG_PAGE = 50;

export interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  location: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  is_admin: boolean;
  /** null sebelum SQL 0013 dijalankan */
  admin_role?: 'super' | 'admin' | null;
  admin_permissions?: AdminArea[] | null;
  journal_count: number;
  total_count: number;
}

export async function fetchUsers(search: string, page: number): Promise<AdminUser[]> {
  const { data, error } = await supabase.rpc('admin_users', {
    p_search: search || null,
    p_limit: LOG_PAGE,
    p_offset: page * LOG_PAGE,
  });
  if (error) throw error;
  return (data ?? []) as AdminUser[];
}

/** Peta id pengguna → { nama, email } untuk melabeli log (maks. 2.000 akun). */
export async function fetchUserNames(): Promise<Map<string, { name: string; email: string }>> {
  const map = new Map<string, { name: string; email: string }>();
  for (let p = 0; p < 40; p++) {
    const rows = await fetchUsers('', p);
    for (const u of rows) map.set(u.id, { name: u.full_name?.trim() || u.email.split('@')[0], email: u.email });
    if (rows.length < LOG_PAGE) break;
  }
  return map;
}

/** Super Admin: atur peran akun ('super', 'admin' + menu, atau null = cabut). Fungsi admin_set_admin, SQL 0013. */
export async function setAdminRole(userId: string, role: 'super' | 'admin' | null, permissions: AdminArea[] = []): Promise<void> {
  const { error } = await supabase.rpc('admin_set_admin', { p_user: userId, p_role: role, p_permissions: permissions });
  if (error) throw new Error(error.message);
}

/** Kirim email atur ulang kata sandi ke pengguna (lewat layanan email Supabase). */
export async function sendPasswordReset(email: string): Promise<string | null> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/masuk?tab=sandi-baru` });
  return error ? error.message : null;
}

export async function fetchPageViews(page: number): Promise<PageViewRow[]> {
  const from = page * LOG_PAGE;
  const { data, error } = await supabase
    .from('page_views')
    .select('id, visitor_id, user_id, path, referrer_host, created_at')
    .order('created_at', { ascending: false })
    .range(from, from + LOG_PAGE - 1);
  if (error) throw error;
  return (data ?? []) as PageViewRow[];
}

export async function fetchEvents(page: number): Promise<EventRow[]> {
  const from = page * LOG_PAGE;
  const { data, error } = await supabase
    .from('events')
    .select('id, visitor_id, user_id, name, path, props, created_at')
    .neq('name', 'page_time')
    .order('created_at', { ascending: false })
    .range(from, from + LOG_PAGE - 1);
  if (error) throw error;
  return (data ?? []) as EventRow[];
}

/** Unduh baris log sebagai CSV (dibuka di Excel/Google Sheets). */
export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    // Cegah formula berbahaya saat dibuka di spreadsheet
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface OrphanProof {
  bucket: 'roaming-bukti' | 'store-bukti';
  name: string;
  created_at: string;
}

/** Berkas bukti transfer yang tidak dipakai pesanan mana pun dan sudah lebih dari `days` hari. */
export async function fetchOrphanProofs(days = 7): Promise<OrphanProof[]> {
  const { data, error } = await supabase.rpc('admin_bukti_tak_terpakai', { p_days: days });
  if (error) throw error;
  return (data ?? []) as OrphanProof[];
}

/** Hapus berkas bukti lewat Storage API (kebijakan hanya mengizinkan admin). Mengembalikan jumlah yang terhapus. */
export async function removeOrphanProofs(items: OrphanProof[]): Promise<number> {
  let removed = 0;
  for (const bucket of ['roaming-bukti', 'store-bukti'] as const) {
    const names = items.filter((i) => i.bucket === bucket).map((i) => i.name);
    for (let i = 0; i < names.length; i += 100) {
      const { data, error } = await supabase.storage.from(bucket).remove(names.slice(i, i + 100));
      if (error) throw error;
      removed += data?.length ?? 0;
    }
  }
  return removed;
}
