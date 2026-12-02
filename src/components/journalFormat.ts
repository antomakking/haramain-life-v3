import { BookOpen, CheckCircle2, Footprints, HandHeart, MoreHorizontal, RotateCw, type LucideIcon } from 'lucide-react';
import type { TKey } from '../i18n';
import { AST_TZ } from '../lib/prayer';
import type { JournalEntry, JournalKind } from '../lib/journal';

export const KIND_ICON: Record<JournalKind, LucideIcon> = {
  tawaf: RotateCw,
  sai: Footprints,
  quran: BookOpen,
  jamaah: CheckCircle2,
  dua: HandHeart,
  other: MoreHorizontal,
};

export const UNIT: Partial<Record<JournalKind, TKey>> = { tawaf: 'ju_tawaf', sai: 'ju_sai', quran: 'ju_quran', jamaah: 'ju_jamaah' };

export function entryLabel(e: JournalEntry, t: (k: TKey) => string): string {
  const unit = UNIT[e.kind];
  return e.amount != null && unit ? `${t(`jk_${e.kind}` as TKey)} · ${e.amount} ${t(unit)}` : t(`jk_${e.kind}` as TKey);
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

