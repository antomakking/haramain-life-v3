import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase } from '../lib/supabaseLazy';
import { trackEvent } from '../lib/analytics';
import { clearLocalProgress, flushProgress, hasProgressOwner, pullProgress, watchProgress } from '../lib/progressSync';

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  location: string | null;
}

/** Menu Dasbor Admin yang bisa diberikan Super Admin ke Admin (SQL 0013; 'fusha' dari SQL 0020). */
export type AdminArea = 'statistik' | 'pengguna' | 'roaming' | 'store' | 'konten' | 'saran' | 'fusha';
export const ADMIN_AREAS: { key: AdminArea; label: string }[] = [
  { key: 'statistik', label: 'Statistik & log' },
  { key: 'pengguna', label: 'Pengguna' },
  { key: 'roaming', label: 'Roaming' },
  { key: 'store', label: 'Store' },
  { key: 'konten', label: 'Konten' },
  { key: 'saran', label: 'Saran' },
  { key: 'fusha', label: 'Ujian Fusha' },
];

interface AdminAccess {
  role: 'super' | 'admin';
  permissions: AdminArea[];
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
  phone: string;
  location: string;
}

interface AuthValue {
  /** true sampai sesi tersimpan selesai dibaca */
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  displayName: string | null;
  /** Akun terdaftar sebagai admin (Super Admin atau Admin). */
  isAdmin: boolean;
  isSuperAdmin: boolean;
  /** Boleh membuka menu admin ini (Super Admin selalu boleh). */
  adminCan: (area: AdminArea) => boolean;
  /** true saat pengguna membuka tautan "atur ulang kata sandi" dari email */
  recovering: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (data: SignUpData) => Promise<{ error: string | null; needsConfirm: boolean }>;
  updateProfile: (fields: Partial<Pick<Profile, 'full_name' | 'phone' | 'location'>>) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  sendReset: (email: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Sesi masuk hanya berlaku pada hari kalender yang sama (waktu perangkat). */
const LOGIN_DAY_KEY = 'hl-login-day';
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
function readLoginDay(): string | null {
  try {
    return localStorage.getItem(LOGIN_DAY_KEY);
  } catch {
    return null;
  }
}
function writeLoginDay(v: string | null) {
  try {
    if (v) localStorage.setItem(LOGIN_DAY_KEY, v);
    else localStorage.removeItem(LOGIN_DAY_KEY);
  } catch {
    /* abaikan */
  }
}
/**
 * Nama tampilan terakhir yang dimuat dari profil, disimpan di perangkat agar saat
 * halaman dimuat ulang langsung tampil nama terbaru, bukan nama dari data akun
 * saat daftar (user_metadata) sambil menunggu profil termuat.
 */
const NAME_KEY = 'hl-nama';
function readCachedName(userId: string): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(NAME_KEY) || 'null') as { id?: string; name?: string | null } | null;
    return v && v.id === userId ? (v.name ?? null) : null;
  } catch {
    return null;
  }
}
function writeCachedName(userId: string | null, name: string | null) {
  try {
    if (userId && name) localStorage.setItem(NAME_KEY, JSON.stringify({ id: userId, name }));
    else localStorage.removeItem(NAME_KEY);
  } catch {
    /* abaikan */
  }
}

/** Keluarkan pengguna bila hari sudah berganti sejak ia masuk. Mengembalikan true bila sesi diakhiri. */
async function expireIfNewDay(session: Session | null): Promise<boolean> {
  if (!session) return false;
  const day = readLoginDay();
  if (!day) {
    writeLoginDay(today());
    return false;
  }
  if (day === today()) return false;
  writeLoginDay(null);
  await flushProgress();
  await (await getSupabase()).auth.signOut({ scope: 'local' });
  return true;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [admin, setAdmin] = useState<AdminAccess | null>(null);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    // Pustaka Supabase dimuat setelah tampilan pertama (lihat lib/supabaseLazy.ts)
    let alive = true;
    let unsubscribe: (() => void) | null = null;
    getSupabase().then((supabase) => {
      if (!alive) return;
      supabase.auth.getSession().then(async ({ data }) => {
        const expired = await expireIfNewDay(data.session);
        if (!alive) return;
        setSession(expired ? null : data.session);
        setLoading(false);
      });
      const { data } = supabase.auth.onAuthStateChange((event, s) => {
        setSession(s);
        if (event === 'SIGNED_IN' && !readLoginDay()) {
          // Login baru (bukan pemulihan sesi): catat tanggal & event "Masuk akun" (email maupun Google).
          writeLoginDay(today());
          const method = (s?.user.app_metadata?.provider as string | undefined) ?? 'email';
          window.setTimeout(() => trackEvent('sign_in', { method }), 0);
        }
        if (event === 'PASSWORD_RECOVERY') setRecovering(true);
        if (event === 'SIGNED_OUT') {
          setRecovering(false);
          writeLoginDay(null);
          writeCachedName(null, null);
        }
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    // Periksa lagi saat aplikasi dibuka kembali dan setiap menit (melewati tengah malam).
    const check = () => {
      getSupabase()
        .then((sb) => sb.auth.getSession())
        .then(({ data: d }) => expireIfNewDay(d.session));
    };
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(check, 60_000);
    return () => {
      alive = false;
      unsubscribe?.();
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, []);

  const userId = session?.user.id ?? null;

  // Progres belajar & pendamping: muat dari akun saat masuk, kirim perubahan, hapus dari perangkat saat keluar
  useEffect(() => {
    if (loading) return;
    if (!userId) {
      if (hasProgressOwner()) clearLocalProgress();
      return;
    }
    pullProgress(userId).catch(() => undefined);
    return watchProgress();
  }, [userId, loading]);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setAdmin(null);
      return;
    }
    let alive = true;
    // Dijalankan terpisah dari onAuthStateChange agar tidak mengunci klien Supabase
    getSupabase().then((supabase) => {
      supabase
        .from('profiles')
        .select('id, full_name, phone, location')
        .eq('id', userId)
        .maybeSingle()
        .then(({ data, error }) => {
          if (!alive) return;
          setProfile(data);
          if (!error) writeCachedName(userId, data?.full_name ?? null);
        });
      // select('*'): sebelum SQL 0013 dijalankan kolom role belum ada, dan admin dianggap Super Admin
      supabase
        .from('admins')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()
        .then(({ data }) => {
          if (!alive) return;
          if (!data) return setAdmin(null);
          const row = data as { role?: string; permissions?: string[] | null };
          setAdmin(
            row.role === 'admin'
              ? { role: 'admin', permissions: (row.permissions ?? []) as AdminArea[] }
              : { role: 'super', permissions: [] },
          );
        });
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await (await getSupabase()).auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }, []);

  const signUp = useCallback(async ({ name, email, password, phone, location: place }: SignUpData) => {
    const { data, error } = await (await getSupabase()).auth.signUp({
      email,
      password,
      options: { data: { full_name: name, phone, location: place }, emailRedirectTo: `${location.origin}/` },
    });
    return { error: error ? error.message : null, needsConfirm: !error && !data.session };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await (await getSupabase()).auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/` },
    });
    return error ? error.message : null;
  }, []);

  const sendReset = useCallback(async (email: string) => {
    const { error } = await (await getSupabase()).auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/masuk?tab=sandi-baru` });
    return error ? error.message : null;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await (await getSupabase()).auth.updateUser({ password });
    if (!error) setRecovering(false);
    return error ? error.message : null;
  }, []);

  const updateProfile = useCallback(
    async (fields: Partial<Pick<Profile, 'full_name' | 'phone' | 'location'>>) => {
      if (!userId) return 'not signed in';
      const { data, error } = await (await getSupabase())
        .from('profiles')
        .update({ ...fields, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select('id, full_name, phone, location')
        .single();
      if (error) return error.message;
      setProfile(data);
      writeCachedName(userId, data.full_name);
      // Samakan nama di data akun, yang dipakai sebelum profil termuat
      if ('full_name' in fields) {
        getSupabase()
          .then((sb) => sb.auth.updateUser({ data: { full_name: data.full_name } }))
          .catch(() => undefined);
      }
      return null;
    },
    [userId],
  );

  const signOut = useCallback(async () => {
    // Kirim progres yang tertunda ke akun sebelum sesi berakhir
    await flushProgress();
    await (await getSupabase()).auth.signOut();
  }, []);

  const user = session?.user ?? null;
  const ownProfile = profile && profile.id === userId ? profile : null;
  const cachedName = useMemo(() => (userId ? readCachedName(userId) : null), [userId]);
  const displayName =
    ownProfile?.full_name ||
    (!ownProfile ? cachedName : null) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split('@')[0] ||
    null;

  const isAdmin = admin !== null;
  const isSuperAdmin = admin?.role === 'super';
  const adminCan = useCallback(
    (area: AdminArea) => !!admin && (admin.role === 'super' || admin.permissions.includes(area)),
    [admin],
  );

  const value = useMemo(
    () => ({
      loading,
      session,
      user,
      profile: ownProfile,
      displayName,
      isAdmin,
      isSuperAdmin,
      adminCan,
      recovering,
      signIn,
      signUp,
      updateProfile,
      signInWithGoogle,
      sendReset,
      updatePassword,
      signOut,
    }),
    [loading, session, user, ownProfile, displayName, isAdmin, isSuperAdmin, adminCan, recovering, signIn, signUp, updateProfile, signInWithGoogle, sendReset, updatePassword, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}

/** Terjemahkan pesan galat Supabase yang umum ke bahasa pengguna. */
export function authErrorKey(message: string):
  | 'err_invalid_login'
  | 'err_email_taken'
  | 'err_weak_password'
  | 'err_not_confirmed'
  | 'err_rate_limit'
  | 'err_network'
  | 'err_generic' {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'err_invalid_login';
  if (m.includes('already registered') || m.includes('already been registered')) return 'err_email_taken';
  if (m.includes('password should') || m.includes('weak password')) return 'err_weak_password';
  if (m.includes('not confirmed')) return 'err_not_confirmed';
  if (m.includes('rate limit') || m.includes('too many')) return 'err_rate_limit';
  if (m.includes('fetch') || m.includes('network')) return 'err_network';
  return 'err_generic';
}
