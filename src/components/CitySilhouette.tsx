import type { City } from '../lib/prayer';

/**
 * Ilustrasi garis Ka'bah (Makkah) & Kubah Hijau (Madinah) sebagai watermark kartu sapaan,
 * mengikuti bentuk aslinya: Ka'bah berkiswah dengan hizam & kain ihram terangkat diapit dua menara,
 * Kubah Hijau bergaris rusuk dengan drum berjendela lengkung diapit dua menara.
 */
const SW = 0.42;

/** Menara: bulan sabit, puncak, kepala, balkon, batang. `top` = ujung sabit, `x` = sumbu. */
function Minaret({ x, top, bottom, bulb = false }: { x: number; top: number; bottom: number; bulb?: boolean }) {
  const y = top;
  return (
    <g>
      {/* bulan sabit */}
      <path d={`M${x - 0.55} ${y + 0.2}a0.6 0.6 0 1 0 1.1 0`} />
      <path d={`M${x} ${y + 0.8}v1.1`} />
      <circle cx={x} cy={y + 2.2} r={0.3} />
      {bulb ? (
        // kepala berbentuk bawang (menara Nabawi)
        <path d={`M${x} ${y + 2.5}c-0.9 0.9-0.9 2.3 0 3.2c0.9-0.9 0.9-2.3 0-3.2Z`} />
      ) : (
        // kepala kubah kecil (menara Masjidil Haram)
        <path d={`M${x - 0.9} ${y + 4.4}a0.9 1.6 0 0 1 1.8 0Z`} />
      )}
      {/* balkon */}
      <path d={`M${x - 1.25} ${y + 5.9}h2.5M${x - 1.25} ${y + 6.6}h2.5M${x - 1.05} ${y + 5.9}v0.7M${x + 1.05} ${y + 5.9}v0.7`} />
      {/* batang */}
      <path d={`M${x - 0.8} ${y + 4.4}v1.5M${x + 0.8} ${y + 4.4}v1.5M${x - 0.85} ${y + 6.6}V${bottom}M${x + 0.85} ${y + 6.6}V${bottom}`} />
    </g>
  );
}

function KabahLine() {
  return (
    <svg viewBox="0 0 32 32" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <mask id="hl-kabah-behind">
          <rect width="32" height="32" fill="white" />
          <path d="M6 12.4 10 11.2l16 .9v14.6L10 27.6l-4-1.3Z" fill="black" />
        </mask>
      </defs>
      {/* dua menara di belakang */}
      <g mask="url(#hl-kabah-behind)">
        <Minaret x={12.6} top={2.2} bottom={13} />
        <Minaret x={21.6} top={1.8} bottom={13} />
      </g>
      {/* badan Ka'bah: sisi kiri sempit, sisi depan lebar */}
      <path d="M6 12.4 10 11.2l16 .9v14.6L10 27.6l-4-1.3Z" />
      <path d="M10 11.2v16.4" />
      {/* hizam (sabuk kaligrafi) */}
      <path d="M6 15.3 10 14.3l16 .8M6 16.6 10 15.7l16 .8" strokeWidth={0.75} />
      {/* panel kaligrafi di bawah hizam */}
      <path d="M11.4 17.4h2.4v1.1h-2.4zM15.4 17.6h2.4v1.1h-2.4zM19.4 17.8h2.4v1.1h-2.4zM7 17.2l1.8-.4v1l-1.8.4z" strokeWidth={0.3} />
      <circle cx="14.6" cy="18" r=".35" strokeWidth={0.3} />
      <circle cx="18.6" cy="18.2" r=".35" strokeWidth={0.3} />
      <circle cx="22.6" cy="18.4" r=".35" strokeWidth={0.3} />
      {/* kain kiswah terangkat (lipatan putih) */}
      <path d="M6 21.4q2 1.5 4 .1q2.7 2.3 5.4.2q2.7 2.3 5.3.2q2.7 2.2 5.3.1" />
      {/* susunan batu di bawahnya */}
      <path d="M6 23.9 10 23.7l16 .3M6 25.2 10 25.6l16-.1M13.5 23.8v1.8M17.5 23.9v1.7M21.5 24v1.6M8 23.8v1.6" strokeWidth={0.3} />
      {/* serambi berlengkung di kiri & kanan */}
      <path d="M0.5 27.4v-3.6a1.2 1.2 0 0 1 2.4 0v3.6M3.4 27.2v-2.8a.9.9 0 0 1 1.8 0v2.6M27.4 26.9v-3.1a1.1 1.1 0 0 1 2.2 0v3.3M30.1 27.2v-3.4" strokeWidth={0.3} />
      <path d="M0.5 22.4h4.7M27.2 22.3h4.3" strokeWidth={0.3} />
      {/* lantai mataf */}
      <path d="M0.5 28.6h31" />
    </svg>
  );
}

function KubahLine() {
  const dome = 'M7 19.4C7 13.4 10.8 10.3 16 7.6c5.2 2.7 9 5.8 9 11.8Z';
  return (
    <svg viewBox="0 0 32 32" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <mask id="hl-kubah-behind">
          <rect width="32" height="32" fill="white" />
          <path d={dome} fill="black" />
          <rect x="6" y="19.4" width="20" height="10" fill="black" />
        </mask>
      </defs>
      {/* dua menara di belakang kubah (kanan lebih tinggi, seperti di foto) */}
      <g mask="url(#hl-kubah-behind)">
        <Minaret x={9.6} top={4.4} bottom={20} bulb />
        <Minaret x={23} top={1.4} bottom={20} bulb />
      </g>
      {/* puncak kubah: bulan sabit, manik-manik, mahkota */}
      <path d="M15.45 1.9a.6.6 0 1 0 1.1 0" />
      <path d="M16 2.5v1M16 4.7v.6" />
      <circle cx="16" cy="4.1" r=".45" />
      <circle cx="16" cy="5.8" r=".5" />
      <path d="M14.9 7.6c.2-.8.6-1.2 1.1-1.3.5.1.9.5 1.1 1.3" />
      {/* kubah bergaris rusuk */}
      <path d={dome} />
      <path d="M16 7.6c-2.6 2.4-3.6 6.4-3.6 11.8M16 7.6c-4.4 2.4-6.2 6.4-6.4 11.8M16 7.6v11.8M16 7.6c2.6 2.4 3.6 6.4 3.6 11.8M16 7.6c4.4 2.4 6.2 6.4 6.4 11.8" strokeWidth={0.28} />
      {/* cincin dasar kubah */}
      <path d="M6.6 19.4h18.8v1H6.6z" />
      {/* drum atas dengan jendela lengkung */}
      <path d="M7 20.4v3.2h18v-3.2" />
      <path d="M8.6 23.1v-1.3a.6.6 0 0 1 1.2 0v1.3M11.4 23.1v-1.3a.6.6 0 0 1 1.2 0v1.3M14.2 23.1v-1.3a.6.6 0 0 1 1.2 0v1.3M17 23.1v-1.3a.6.6 0 0 1 1.2 0v1.3M19.8 23.1v-1.3a.6.6 0 0 1 1.2 0v1.3M22.6 23.1v-1.3a.6.6 0 0 1 1.2 0v1.3" strokeWidth={0.3} />
      {/* dasar bersegi dengan lengkung besar */}
      <path d="M6.2 23.6h19.6v.7H6.2zM6.6 24.3v3.6h18.8v-3.6" />
      <path d="M8.2 27.9v-1.4a1 1 0 0 1 2 0v1.4M21.8 27.9v-1.4a1 1 0 0 1 2 0v1.4" strokeWidth={0.3} />
      {/* kubah kecil putih di depan */}
      <path d="M13.4 27.9a2.6 2 0 0 1 5.2 0M16 25.9v-.5" strokeWidth={0.3} />
      {/* pagar bergerigi di atap */}
      <path d="M0.5 28.6h31M0.5 28.6v-.6h.7v.6m.6 0v-.6h.7v.6m.6 0v-.6h.7v.6m.6 0v-.6h.7v.6m.6 0v-.6h.7v.6M26.6 28.6v-.6h.7v.6m.6 0v-.6h.7v.6m.6 0v-.6h.7v.6m.6 0v-.6h.7v.6" strokeWidth={0.3} />
    </svg>
  );
}

export function CitySilhouette({ city }: { city: City }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
      <div className="absolute -right-2 bottom-[50px] h-[185px] w-[185px] text-gold/[0.2]">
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
