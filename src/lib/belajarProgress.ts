/** Progres Belajar Haji/Umrah: id langkah yang sudah ditandai selesai, disimpan di perangkat. */
export function loadBelajarDone(kind: 'haji' | 'umrah'): string[] {
  try {
    const raw = localStorage.getItem(`haramain_belajar_${kind}`);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
