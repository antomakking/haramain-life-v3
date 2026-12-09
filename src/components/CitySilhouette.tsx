import type { City } from '../lib/prayer';

/** Siluet Ka'bah & menara jam (Makkah) dan Kubah Hijau & menara (Madinah) untuk kartu sapaan. */
function Makkah() {
  return (
    <svg viewBox="0 0 240 160" className="h-full w-full -scale-x-100" fill="currentColor" aria-hidden>
      {/* Menara jam Abraj Al-Bait (di belakang, sisi kiri setelah dicerminkan) */}
      <g opacity="0.38">
        <rect x="122" y="104" width="18" height="56" />
        <rect x="196" y="110" width="18" height="50" />
        <path d="M140 160V70h56v90z" />
        <path d="M148 70V34h40v36z" />
        <path fillRule="evenodd" d="M150 34h36V14h-36zm18-2a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" />
        <path d="M164 14 168 0l4 14z" />
        <rect x="150" y="56" width="36" height="3" />
      </g>
      <g transform="translate(22 0)">
        {/* Ka'bah */}
        <path d="M20 92h66v68H20z" stroke="#13261D" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M86 92l30-10v68l-30 10z" opacity="0.7" stroke="#13261D" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M20 92l30-10h66l-30 10z" opacity="0.9" />
        {/* Hizam (sabuk kaligrafi) */}
        <path d="M20 103h66v6H20z" fill="#13261D" opacity="0.6" />
        <path d="M86 103l30-10v6l-30 10z" fill="#13261D" opacity="0.6" />
        {/* Pintu */}
        <path d="M62 126h14v28H62z" fill="#13261D" opacity="0.6" />
      </g>
      {/* Lantai thawaf */}
      <path d="M0 160c40-10 200-10 240 0z" opacity="0.4" />
    </svg>
  );
}

function Madinah() {
  return (
    <svg viewBox="0 0 240 160" className="h-full w-full" fill="currentColor" aria-hidden>
      {/* Menara kiri & kanan */}
      {[34, 206].map((x) => (
        <g key={x}>
          <path d={`M${x - 5} 160V46h10v114z`} />
          <path d={`M${x - 9} 80h18v4h-18zM${x - 9} 112h18v4h-18z`} />
          <path d={`M${x - 5} 46l5-22 5 22z`} />
          <path d={`M${x - 0.8} 24V12h1.6v12z`} />
        </g>
      ))}
      {/* Atap masjid dengan kubah-kubah kecil */}
      <path d="M44 160v-34h152v34z" opacity="0.55" />
      {[62, 84, 156, 178].map((x) => (
        <path key={x} d={`M${x - 9} 126a9 9 0 0 1 18 0z`} opacity="0.55" />
      ))}
      {/* Kubah Hijau */}
      <path d="M94 160v-58h52v58z" />
      <path d="M92 102c0-22 14-30 28-48 14 18 28 26 28 48z" />
      <path d="M119 54V36h2v18z" />
      {/* Bulan sabit di puncak */}
      <path fillRule="evenodd" d="M120 36a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm2.5-2.2a5.4 5.4 0 1 0 0-9.6 6 6 0 0 1 0 9.6z" />
      {/* Jendela drum */}
      <path d="M103 116h6v14h-6zM117 116h6v14h-6zM131 116h6v14h-6z" fill="#13261D" opacity="0.6" />
    </svg>
  );
}

export function CitySilhouette({ city }: { city: City }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
      {/* Cahaya lembut di sudut kanan atas */}
      <div className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-gold/10 blur-2xl" />
      <div className="absolute top-3 -right-2 h-[168px] w-[252px] text-gold [mask-image:linear-gradient(to_left,black_55%,transparent),linear-gradient(to_top,transparent_0%,black_22%)] [mask-composite:intersect]">
        <div className={`absolute inset-0 opacity-0 transition-opacity duration-500 ${city === 'makkah' ? 'opacity-[0.26]' : ''}`}>
          <Makkah />
        </div>
        <div className={`absolute inset-0 opacity-0 transition-opacity duration-500 ${city === 'madinah' ? 'opacity-[0.2]' : ''}`}>
          <Madinah />
        </div>
      </div>
    </div>
  );
}
