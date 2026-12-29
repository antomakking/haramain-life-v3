/**
 * Susunan gambar struk pembelian paket roaming (dipakai api/struk-roaming.ts).
 * Digambar dengan @vercel/og (Satori + resvg) menjadi PNG 1080 px, warna Haramain Life.
 */
import { FONT_400, FONT_600, FONT_800, LOGO_PNG } from './_struk-aset.js';

export type StrukData = {
  code: string;
  customer_name: string;
  phone: string; // 628xxxxxxxxxx
  operator: string;
  quota: string;
  days: number;
  price: number;
  unique_code: number;
  amount: number;
  bank: string;
  active_date: string; // YYYY-MM-DD
  created_at: string;
  paid_at: string | null;
  activated_at: string | null;
};

export const STRUK_WIDTH = 1080;
export const STRUK_HEIGHT = 1800;

const INK = '#13261D';
const GOLD = '#E2B24C';
const GOLD_SOFT = '#D9B25F';
const GOLD_DEEP = '#845A09';
const SAND = '#F4F1EA';
const PAPER = '#FFFDF8';
const LINE = '#E6DFD0';
const MUTED = '#4A5D52';
const PINE = '#1E4A35';

const TOP_H = 326; // tinggi bagian atas kartu sampai sobekan tiket

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

type El = { type: string; props: Record<string, unknown> };
type Child = El | string | null | false | undefined;
type Style = Record<string, string | number>;

const h = (type: string, style: Style, ...children: Child[]): El => {
  const kids = children.filter((c): c is El | string => c !== null && c !== false && c !== undefined);
  return { type, props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids } };
};
const img = (src: string, style: Style): El => ({ type: 'img', props: { src, width: style.width, height: style.height, style } });
const svg = (w: number, hgt: number, inner: string): El => ({
  type: 'img',
  props: {
    width: w,
    height: hgt,
    src: `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}">${inner}</svg>`)}`,
  },
});

export const rupiah = (n: number) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID').replace(/,/g, '.');

/** Tanggal + jam dalam WIB, mis. "29 Des 2026 · 08.30 WIB". */
export function waktuWib(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(new Date(iso).getTime() + 7 * 3600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${p(d.getUTCHours())}.${p(d.getUTCMinutes())} WIB`;
}

export function tanggal(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return `${d} ${BULAN[(m || 1) - 1]} ${y}`;
}

/** 6281234567890 → "0812 •••• 7890": cukup bagi pembeli untuk mengenali nomornya. */
export function nomorSamar(phone: string): string {
  const local = '0' + phone.replace(/^62/, '');
  return `${local.slice(0, 4)} •••• ${local.slice(-4)}`;
}

const singkat = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

export function metodeBayar(bank: string): string {
  if (bank === 'qris') return 'QRIS · Haramain Celluler';
  return 'Transfer ' + bank.toUpperCase();
}

const CHECK = `<circle cx="22" cy="22" r="22" fill="#2E7D4F"/><path d="M12.5 22.5l6.5 6.5 13-13.5" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;

// Hiasan bintang delapan (khas geometri Islam) bergaris emas tipis.
const STAR = (s: number, color: string, op: number) => {
  const c = s / 2;
  const r = s * 0.46;
  const sq = (rot: number) =>
    `<rect x="${c - r * 0.707}" y="${c - r * 0.707}" width="${r * 1.414}" height="${r * 1.414}" transform="rotate(${rot} ${c} ${c})" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="2"/>`;
  return sq(0) + sq(45) + `<circle cx="${c}" cy="${c}" r="${r * 0.42}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="2"/>`;
};

function row(label: string, value: string, opts: { strong?: boolean; last?: boolean } = {}): El {
  return h(
    'div',
    {
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '22px 0',
      borderBottom: opts.last ? 'none' : `2px dashed ${LINE}`,
    },
    h('div', { fontSize: 30, color: MUTED, fontWeight: 400 }, label),
    h('div', { fontSize: 31, color: INK, fontWeight: opts.strong ? 800 : 600, maxWidth: 600, textAlign: 'right' }, value),
  );
}

export function strukElement(o: StrukData): El {
  const W = STRUK_WIDTH;
  const paket = `${o.operator} ${o.quota}`;

  return h(
    'div',
    { width: W, height: STRUK_HEIGHT, background: SAND, fontFamily: 'Jakarta', position: 'relative', flexDirection: 'column', alignItems: 'center' },
    // Latar atas hijau tua
    h('div', { position: 'absolute', top: 0, left: 0, width: W, height: 560, background: INK }),
    h('div', { position: 'absolute', top: -60, left: -70 }, svg(300, 300, STAR(300, GOLD, 0.16))),
    h('div', { position: 'absolute', top: 250, left: W - 210 }, svg(280, 280, STAR(280, GOLD, 0.12))),
    h('div', { position: 'absolute', top: 40, left: W - 120 }, svg(90, 90, STAR(90, GOLD, 0.22))),

    // Kepala: logo + nama
    h(
      'div',
      { position: 'relative', flexDirection: 'column', alignItems: 'center', marginTop: 56 },
      h(
        'div',
        { width: 132, height: 132, borderRadius: 66, background: '#fff', border: `4px solid ${GOLD}`, alignItems: 'center', justifyContent: 'center' },
        img(LOGO_PNG, { width: 118, height: 118, borderRadius: 59 }),
      ),
      h('div', { marginTop: 22, fontSize: 46, fontWeight: 800, color: '#fff', letterSpacing: -0.5 }, 'Haramain Life'),
      h('div', { marginTop: 6, fontSize: 18, fontWeight: 600, color: GOLD_SOFT, letterSpacing: 7 }, 'MAKKAH · MADINAH'),
    ),

    // Kartu struk
    h(
      'div',
      {
        position: 'absolute',
        top: 330,
        left: 70,
        width: W - 140,
        height: STRUK_HEIGHT - 330 - 70,
        background: PAPER,
        borderRadius: 36,
        flexDirection: 'column',
        boxShadow: '0 18px 40px rgba(19,38,29,0.18)',
        border: `2px solid ${GOLD}`,
      },
      // Judul & status
      h(
        'div',
        { flexDirection: 'column', alignItems: 'center', padding: '48px 56px 0', height: TOP_H },
        h('div', { fontSize: 22, fontWeight: 800, color: GOLD_DEEP, letterSpacing: 6 }, 'STRUK PEMBELIAN PAKET ROAMING'),
        h(
          'div',
          { marginTop: 26, alignItems: 'center', background: '#E8F3EC', borderRadius: 40, padding: '10px 26px 10px 12px' },
          svg(44, 44, CHECK),
          h('div', { marginLeft: 14, fontSize: 27, fontWeight: 800, color: '#1F6B41' }, 'Lunas · Paket sudah aktif'),
        ),
        h('div', { marginTop: 30, fontSize: 25, color: MUTED }, 'Total dibayar'),
        h('div', { marginTop: 4, fontSize: 84, fontWeight: 800, color: INK }, rupiah(o.amount)),
        h('div', { marginTop: 6, fontSize: 26, color: MUTED }, waktuWib(o.activated_at || o.paid_at || o.created_at)),
      ),

      // Sobekan tiket
      h(
        'div',
        { marginLeft: -28, width: W - 140 + 56, height: 52, alignItems: 'center' },
        h('div', { width: 52, height: 52, borderRadius: 26, background: SAND, borderRight: `2px solid ${GOLD}` }),
        h('div', { flexGrow: 1, height: 0, borderTop: `3px dashed ${LINE}`, margin: '0 12px' }),
        h('div', { width: 52, height: 52, borderRadius: 26, background: SAND, borderLeft: `2px solid ${GOLD}` }),
      ),

      // Rincian
      h(
        'div',
        { flexDirection: 'column', padding: '4px 56px 0' },
        row('No. pesanan', o.code, { strong: true }),
        row('Atas nama', singkat(o.customer_name, 30)),
        row('Nomor HP', nomorSamar(o.phone)),
        row('Paket', paket),
        row('Masa aktif', `${o.days} hari · mulai ${tanggal(o.active_date)}`),
        row('Metode bayar', metodeBayar(o.bank), { last: true }),
      ),

      // Hitungan harga
      h(
        'div',
        { flexDirection: 'column', margin: '18px 56px 0', padding: '18px 34px', background: SAND, borderRadius: 24 },
        h(
          'div',
          { justifyContent: 'space-between', padding: '10px 0' },
          h('div', { fontSize: 28, color: MUTED }, 'Harga paket'),
          h('div', { fontSize: 28, color: INK, fontWeight: 600 }, rupiah(o.price)),
        ),
        h(
          'div',
          { justifyContent: 'space-between', padding: '10px 0', borderBottom: `2px solid ${LINE}` },
          h('div', { fontSize: 28, color: MUTED }, 'Kode unik'),
          h('div', { fontSize: 28, color: INK, fontWeight: 600 }, rupiah(o.unique_code)),
        ),
        h(
          'div',
          { justifyContent: 'space-between', alignItems: 'center', padding: '16px 0 8px' },
          h('div', { fontSize: 30, color: INK, fontWeight: 800 }, 'Total'),
          h('div', { fontSize: 36, color: PINE, fontWeight: 800 }, rupiah(o.amount)),
        ),
      ),

      // Penutup
      h(
        'div',
        { flexDirection: 'column', alignItems: 'center', marginTop: 'auto', padding: '0 70px 48px' },
        h('div', { fontSize: 30, color: INK, fontWeight: 800 }, 'Jazakumullahu khairan'),
        h('div', { marginTop: 6, fontSize: 26, color: MUTED }, 'Semoga ibadah umrah dan haji Anda lancar dan mabrur.'),
        h(
          'div',
          { marginTop: 20, alignItems: 'center' },
          h('div', { width: 70, height: 2, background: GOLD }),
          h('div', { margin: '0 18px', fontSize: 24, fontWeight: 800, color: GOLD_DEEP, letterSpacing: 2 }, 'haramainlife.com'),
          h('div', { width: 70, height: 2, background: GOLD }),
        ),
      ),
    ),
    h('div', { position: 'absolute', bottom: 26, left: 0, width: W, justifyContent: 'center', fontSize: 20, color: MUTED }, 'Struk ini dibuat otomatis oleh sistem dan sah tanpa tanda tangan.'),
  );
}

const b64ToBuf = (b64: string): ArrayBuffer => {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
};

let fontsCache: { name: string; data: ArrayBuffer; weight: 400 | 600 | 800; style: 'normal' }[] | null = null;
export function strukFonts() {
  fontsCache ??= [
    { name: 'Jakarta', data: b64ToBuf(FONT_400), weight: 400, style: 'normal' },
    { name: 'Jakarta', data: b64ToBuf(FONT_600), weight: 600, style: 'normal' },
    { name: 'Jakarta', data: b64ToBuf(FONT_800), weight: 800, style: 'normal' },
  ];
  return fontsCache;
}
