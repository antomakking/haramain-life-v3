/**
 * URL & publishable key Supabase. Keduanya memang publik (aman ada di aplikasi);
 * perlindungan data diatur oleh Row Level Security di database.
 * Bisa diganti lewat variabel lingkungan VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY.
 * JANGAN pernah menaruh secret key / service_role di sini.
 */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://taxbgzebftvrbxisjvpe.supabase.co';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_r1TWzh9AjP7oMA8fN58lpQ_QiGWStY1';

/** Tempat supabase-js menyimpan sesi di localStorage. */
export const AUTH_STORAGE_KEY = `sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`;
