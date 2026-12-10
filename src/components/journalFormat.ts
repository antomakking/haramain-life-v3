import {
  BookOpen,
  CheckCircle2,
  Droplets,
  Footprints,
  GraduationCap,
  HandCoins,
  HandHeart,
  Landmark,
  MapPinned,
  Moon,
  MoreHorizontal,
  Repeat,
  RotateCw,
  Sparkles,
  Sun,
  Tent,
  Timer,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import type { TKey } from '../i18n';
import { AST_TZ } from '../lib/prayer';
import { KIND_META, LEGACY_UNIT, type JournalEntry, type JournalKind } from '../lib/journal';

export const KIND_ICON: Record<JournalKind, LucideIcon> = {
  umrah: Footprints,
  haji: Tent,
  tawaf: RotateCw,
  sai: Footprints,
  jamaah: CheckCircle2,
  sunnah: Moon,
  raudhah: Sparkles,
  quba: Landmark,
  quran: BookOpen,
  dzikir: Repeat,
  dua: HandHeart,
  zamzam: Droplets,
  itikaf: Timer,
  puasa: UtensilsCrossed,
  sedekah: HandCoins,
  kajian: GraduationCap,
  ziarah: MapPinned,
  other: MoreHorizontal,
};
/** Ikon kelompok. */
export const GROUP_ICON = { manasik: RotateCw, shalat: Sun, amalan: HandHeart } as const;

export function unitOf(kind: JournalKind): string | undefined {
  return kind === 'sai' ? undefined : KIND_META[kind].unit;
}

export function kindLabel(kind: JournalKind, detail: string | null, t: (k: TKey) => string): string {
  const base = t(`jk_${kind}` as TKey);
  return detail ? `${base} ${t(`jd_${kind}_${detail}` as TKey)}` : base;
}

export function entryLabel(e: JournalEntry, t: (k: TKey) => string): string {
  const label = kindLabel(e.kind, e.detail, t);
  const unit = unitOf(e.kind) ?? LEGACY_UNIT[e.kind];
  return e.amount != null && unit ? `${label} · ${e.amount} ${t(`ju_${unit}` as TKey)}` : label;
}

export function entryTime(iso: string, lang: string): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: AST_TZ,
  }).format(new Date(iso));
}
