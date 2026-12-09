import type { City } from '../lib/prayer';

/**
 * Ilustrasi Ka'bah (Makkah) dan Kubah Hijau (Madinah) di latar kartu sapaan.
 * Gaya garis emas + isian tipis agar menyatu dengan kartu hijau tua.
 */
function Kabah() {
  return (
    <svg viewBox="0 0 160 150" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="kb-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E2B24C" stopOpacity="0.55" />
          <stop offset="1" stopColor="#E2B24C" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <g stroke="#E2B24C" strokeWidth="1.4" strokeLinejoin="round">
        {/* atap */}
        <path d="M18 42 80 24l62 18-62 18z" fill="url(#kb-top)" />
        {/* sisi kiri (depan, berpintu) */}
        <path d="M18 42 80 60v80L18 122z" fill="#E2B24C" fillOpacity="0.14" />
        {/* sisi kanan */}
        <path d="M80 60 142 42v80l-62 18z" fill="#E2B24C" fillOpacity="0.24" />
      </g>
      {/* hizam (sabuk kaligrafi emas) */}
      <path d="M18 56 80 74v11L18 67z" fill="#E2B24C" fillOpacity="0.85" />
      <path d="M80 74 142 56v11L80 85z" fill="#E2B24C" fillOpacity="0.7" />
      {/* pola kaligrafi tipis pada hizam */}
      <path
        d="M24 61.8l4 1.2m4 0.2 5 1.5m4 0.3 4 1.2m4 0.1 5 1.5m4 0.4 4 1.2m4 0.1 5 1.5M86 77.6l4-1.2m4-0.3 5-1.4m4-0.4 4-1.2m4-0.2 5-1.4m4-0.3 4-1.2m4-0.2 5-1.4"
        stroke="#13261D"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* pintu Ka'bah */}
      <path d="M56 97l14 4.1v26.5L56 123.5z" fill="#E2B24C" fillOpacity="0.75" />
      <path d="M63 99.1v26.5" stroke="#13261D" strokeOpacity="0.5" strokeWidth="1" />
      {/* Hajar Aswad (sudut) */}
      <circle cx="80" cy="120" r="2.6" fill="#E2B24C" fillOpacity="0.8" />
    </svg>
  );
}

function Kubah() {
  return (
    <svg viewBox="0 0 160 150" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="kh-dome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E2B24C" stopOpacity="0.38" />
          <stop offset="0.55" stopColor="#E2B24C" stopOpacity="0.18" />
          <stop offset="1" stopColor="#E2B24C" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {/* bulan sabit & tiang */}
      <path fillRule="evenodd" fill="#E2B24C" fillOpacity="0.9" d="M80 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm3-2.6a6.2 6.2 0 1 0 0-10.8 6.8 6.8 0 0 1 0 10.8z" />
      <path d="M80 18v14" stroke="#E2B24C" strokeWidth="2" />
      <circle cx="80" cy="34" r="3" fill="#E2B24C" fillOpacity="0.9" />
      <g stroke="#E2B24C" strokeWidth="1.4" strokeLinejoin="round">
        {/* kubah */}
        <path d="M36 92c0-30 22-40 44-56 22 16 44 26 44 56z" fill="url(#kh-dome)" />
        {/* garis rusuk kubah */}
        <path d="M80 37c-10 14-14 34-14 55M80 37c10 14 14 34 14 55M80 37v55" fill="none" strokeOpacity="0.45" strokeWidth="1" />
        {/* cincin dasar kubah */}
        <path d="M30 92h100v8H30z" fill="#E2B24C" fillOpacity="0.7" />
        {/* drum */}
        <path d="M38 100h84v40H38z" fill="#E2B24C" fillOpacity="0.14" />
      </g>
      {/* jendela lengkung */}
      {[50, 66, 82, 98].map((x) => (
        <path key={x} d={`M${x} 132v-16a6 6 0 0 1 12 0v16z`} fill="#E2B24C" fillOpacity="0.45" />
      ))}
    </svg>
  );
}

export function CitySilhouette({ city }: { city: City }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
      {/* cahaya lembut di belakang ilustrasi */}
      <div className="absolute top-6 -right-6 h-44 w-44 rounded-full bg-gold/15 blur-3xl" />
      <div className="absolute top-3 -right-5 h-[142px] w-[152px] opacity-45 [mask-image:linear-gradient(to_top,transparent_0%,black_30%)]">
        <div className={`absolute inset-0 transition-all duration-500 ${city === 'makkah' ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
          <Kabah />
        </div>
        <div className={`absolute inset-0 transition-all duration-500 ${city === 'madinah' ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
          <Kubah />
        </div>
      </div>
    </div>
  );
}
