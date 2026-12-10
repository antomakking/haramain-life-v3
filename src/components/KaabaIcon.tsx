/** Ikon garis Ka'bah bergaya lucide. */
export function KaabaIcon({ size = 24, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" aria-hidden>
      <path d="M12 3 3.5 6.5v10L12 21l8.5-4.5v-10L12 3Z" />
      <path d="M3.5 6.5 12 10l8.5-3.5M12 10v11" />
      <path d="M3.5 9.5 12 13l8.5-3.5" strokeWidth={2.6} />
      <path d="M15 19.4v-4.6l2.6-1.1v4.3" />
    </svg>
  );
}
