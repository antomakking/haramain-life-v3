import { setHaid } from './pendampingHaid';
import { getSupabase } from './supabaseLazy';

/**
 * Progres yang disimpan di akun (tabel user_progress) sekaligus di perangkat.
 * Saat masuk: data akun dimuat ke perangkat (atau progres perangkat dikirim bila akun belum punya).
 * Saat keluar: progres dihapus dari perangkat agar tidak terlihat pengguna lain.
 */
export const PROGRESS_KEYS = {
  belajar_haji: 'haramain_belajar_haji',
  belajar_umrah: 'haramain_belajar_umrah',
  pendamping_haji: 'haramain_pendamping_haji',
  pendamping_umrah: 'haramain_pendamping_umrah',
  baca_sirah: 'haramain_baca_sirah',
  belajar_fusha: 'haramain_belajar_fusha',
} as const;
export type ProgressKey = keyof typeof PROGRESS_KEYS;

/** Pemilik (id akun) progres yang ada di perangkat. */
const OWNER = 'haramain_progress_owner';
/** Kunci yang berubah tetapi belum terkirim ke akun. */
const DIRTY = 'haramain_progress_dirty';
const EVT_CHANGED = 'haramain-progress-changed';
/** Dikirim setelah progres perangkat diganti dari akun / dihapus; halaman memuat ulang progresnya. */
export const EVT_PROGRESS_SYNCED = 'haramain-progress-synced';

const byLocal = Object.fromEntries(Object.entries(PROGRESS_KEYS).map(([k, v]) => [v, k])) as Record<string, ProgressKey>;

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function getDirty(): ProgressKey[] {
  const v = readJson(DIRTY);
  return Array.isArray(v) ? (v.filter((x) => typeof x === 'string' && x in PROGRESS_KEYS) as ProgressKey[]) : [];
}
function setDirty(keys: ProgressKey[]) {
  try {
    if (keys.length) localStorage.setItem(DIRTY, JSON.stringify([...new Set(keys)]));
    else localStorage.removeItem(DIRTY);
  } catch {
    /* abaikan */
  }
}

/** Dipanggil setiap kali progres di perangkat disimpan. */
export function notifyProgressChanged(localKey: string) {
  const k = byLocal[localKey];
  if (!k) return;
  setDirty([...getDirty(), k]);
  window.dispatchEvent(new CustomEvent(EVT_CHANGED, { detail: k }));
}

function announce() {
  window.dispatchEvent(new Event(EVT_PROGRESS_SYNCED));
  // Pemberitahuan khusus yang sudah didengar hook masing-masing
  window.dispatchEvent(new CustomEvent('haramain-pendamping'));
  window.dispatchEvent(new CustomEvent('haramain-read-progress', { detail: 'sirah' }));
  window.dispatchEvent(new Event('haramain-fusha'));
}

async function push(keys: ProgressKey[]): Promise<void> {
  const rows = keys
    .map((k) => ({ key: k, value: readJson(PROGRESS_KEYS[k]) }))
    .filter((r): r is { key: ProgressKey; value: NonNullable<unknown> } => r.value != null)
    .map((r) => ({ ...r, updated_at: new Date().toISOString() }));
  const empty = keys.filter((k) => readJson(PROGRESS_KEYS[k]) == null);
  if (rows.length) {
    const { error } = await (await getSupabase()).from('user_progress').upsert(rows, { onConflict: 'user_id,key' });
    if (error) throw error;
  }
  if (empty.length) {
    const { error } = await (await getSupabase()).from('user_progress').delete().in('key', empty);
    if (error) throw error;
  }
  setDirty(getDirty().filter((k) => !keys.includes(k)));
}

/** Satukan progres perangkat dengan akun setelah masuk. */
export async function pullProgress(userId: string): Promise<void> {
  const owner = localStorage.getItem(OWNER);
  if (owner && owner !== userId) {
    // Progres milik akun lain yang belum sempat dihapus: jangan dikirim ke akun ini
    clearLocalProgress(false);
  }
  const { data, error } = await (await getSupabase()).from('user_progress').select('key, value');
  if (error) throw error;
  const remote = new Map((data ?? []).map((r) => [r.key as ProgressKey, r.value as unknown]));
  const dirty = getDirty();
  const toPush: ProgressKey[] = [];
  let changed = false;
  for (const k of Object.keys(PROGRESS_KEYS) as ProgressKey[]) {
    const localVal = readJson(PROGRESS_KEYS[k]);
    if (remote.has(k) && !dirty.includes(k)) {
      const v = JSON.stringify(remote.get(k));
      if (localStorage.getItem(PROGRESS_KEYS[k]) !== v) {
        localStorage.setItem(PROGRESS_KEYS[k], v);
        changed = true;
      }
    } else if (localVal != null) {
      // Akun belum punya (atau perangkat punya perubahan yang belum terkirim): kirim progres perangkat
      toPush.push(k);
    }
  }
  localStorage.setItem(OWNER, userId);
  if (toPush.length) await push(toPush);
  if (changed) announce();
}

/** Apakah perangkat masih menyimpan progres milik suatu akun. */
export const hasProgressOwner = () => {
  try {
    return !!localStorage.getItem(OWNER);
  } catch {
    return false;
  }
};

/** Kirim semua perubahan yang tertunda (dipanggil sebelum keluar). */
export async function flushProgress(): Promise<void> {
  const keys = getDirty();
  if (keys.length) await push(keys).catch(() => undefined);
}

/** Hapus progres dari perangkat (saat keluar). Progres yang belum terkirim tetap disimpan. */
export function clearLocalProgress(keepDirty = true) {
  const dirty = keepDirty ? getDirty() : [];
  for (const k of Object.keys(PROGRESS_KEYS) as ProgressKey[]) {
    if (!dirty.includes(k)) localStorage.removeItem(PROGRESS_KEYS[k]);
  }
  if (!keepDirty) setDirty([]);
  if (!dirty.length) localStorage.removeItem(OWNER);
  // Data kesehatan yang hanya ada di perangkat: jangan terlihat pengguna lain
  setHaid(false);
  // Penanda Al-Qur'an & tadarus sudah tersimpan di akun: hapus juga bila semuanya sudah terkirim
  const q = readJson('haramain_quran') as { logs?: { synced?: boolean }[]; deleted?: unknown[]; mark?: unknown; markSynced?: boolean } | null;
  if (q && !(q.logs ?? []).some((l) => !l.synced) && !(q.deleted ?? []).length && (!q.mark || q.markSynced)) {
    localStorage.removeItem('haramain_quran');
    window.dispatchEvent(new Event('haramain-quran'));
  }
  announce();
}

/** Kirim perubahan progres ke akun selama pengguna masuk. Mengembalikan fungsi pembersih. */
export function watchProgress(): () => void {
  let timer: number | undefined;
  const flush = () => {
    const keys = getDirty();
    if (keys.length) push(keys).catch(() => undefined);
  };
  const onChange = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(flush, 500);
  };
  const onOnline = () => flush();
  window.addEventListener(EVT_CHANGED, onChange);
  window.addEventListener('online', onOnline);
  return () => {
    window.clearTimeout(timer);
    flush();
    window.removeEventListener(EVT_CHANGED, onChange);
    window.removeEventListener('online', onOnline);
  };
}
