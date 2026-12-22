import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Klien Supabase yang dimuat belakangan (impor dinamis).
 *
 * Modul yang ikut dimuat saat beranda pertama kali dibuka (Auth, statistik pengunjung,
 * sinkronisasi progres) memakai ini agar pustaka Supabase (~57 KiB) tidak menahan
 * tampilan pertama. Halaman lain yang dimuat belakangan boleh tetap mengimpor
 * `supabase` langsung dari './supabase'; keduanya memakai klien yang sama.
 */
let client: Promise<SupabaseClient> | null = null;

export function getSupabase(): Promise<SupabaseClient> {
  client ??= import('./supabase').then((m) => m.supabase);
  return client;
}
