import type { City } from '../lib/prayer';

/**
 * Ikon garis besar Ka'bah (Makkah) & Kubah Hijau (Madinah) sebagai watermark kartu sapaan,
 * bergaya sama dengan ikon latar di kartu fitur beranda.
 */
function KabahLine() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={0.62} strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 3 3.5 6.5v10L12 21l8.5-4.5v-10L12 3Z" />
      <path d="M3.5 6.5 12 10l8.5-3.5M12 10v11" />
      <path d="M3.5 9.2 12 12.7l8.5-3.5" strokeWidth={1.3} />
      <path d="M15 19.4v-4.6l2.6-1.1v4.3" />
    </svg>
  );
}

function KubahLine() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={0.62} strokeLinejoin="round" strokeLinecap="round">
      {/* bulan sabit & tiang */}
      <path d="M12.9 1.6a1.4 1.4 0 1 0 0 2.4 1.7 1.7 0 0 1 0-2.4Z" />
      <path d="M12 4v2.2" />
      {/* kubah */}
      <path d="M5 13c0-3.8 3-5.2 7-6.8 4 1.6 7 3 7 6.8" />
      <path d="M12 6.2c-1.6 1.8-2.2 4.2-2.2 6.8M12 6.2c1.6 1.8 2.2 4.2 2.2 6.8" />
      {/* cincin dasar & drum */}
      <path d="M4 13h16v1.8H4z" />
      <path d="M5.2 14.8V21h13.6v-6.2" />
      {/* jendela lengkung */}
      <path d="M7.6 21v-3a1.1 1.1 0 0 1 2.2 0v3M10.9 21v-3a1.1 1.1 0 0 1 2.2 0v3M14.2 21v-3a1.1 1.1 0 0 1 2.2 0v3" />
      <path d="M3 21h18" />
    </svg>
  );
}

export function CitySilhouette({ city }: { city: City }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
      <div className="absolute -right-8 bottom-2 h-[200px] w-[200px] text-gold/[0.16]">
        <div className={`absolute inset-0 transition-all duration-500 ${city === 'makkah' ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
          <KabahLine />
        </div>
        <div className={`absolute inset-0 transition-all duration-500 ${city === 'madinah' ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
          <KubahLine />
        </div>
      </div>
    </div>
  );
}
