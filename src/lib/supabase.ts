import { createClient } from '@supabase/supabase-js';

/**
 * URL & publishable key Supabase. Keduanya memang publik (aman ada di aplikasi);
 * perlindungan data diatur oleh Row Level Security di database.
 * Bisa diganti lewat variabel lingkungan VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY.
 * JANGAN pernah menaruh secret key / service_role di sini.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://taxbgzebftvrbxisjvpe.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_r1TWzh9AjP7oMA8fN58lpQ_QiGWStY1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});
