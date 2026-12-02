/**
 * Katalog Store sementara. Nama & harga masih contoh sampai daftar produk
 * resmi tersedia; harga null ditampilkan sebagai "Harga segera".
 * Pada tahap Store, data ini pindah ke tabel database.
 */
export interface Product {
  id: string;
  category: 'ebook' | 'gift';
  name: { id: string; en: string };
  meta: { id: string; en: string };
  price: number | null;
  tone: 'dark' | 'gold' | 'mint';
}

export const PRODUCTS: Product[] = [
  {
    id: 'ebook-manasik',
    category: 'ebook',
    name: { id: 'Panduan Manasik Umroh', en: 'Umrah Rites Guide' },
    meta: { id: 'PDF · Bahasa Indonesia', en: 'PDF · Indonesian' },
    price: null,
    tone: 'dark',
  },
  {
    id: 'gift-ajwa',
    category: 'gift',
    name: { id: 'Kurma Ajwa Madinah', en: 'Madinah Ajwa Dates' },
    meta: { id: 'Dikirim dari Indonesia', en: 'Ships from Indonesia' },
    price: null,
    tone: 'gold',
  },
  {
    id: 'ebook-doa',
    category: 'ebook',
    name: { id: 'Doa-doa di Tanah Suci', en: 'Duas in the Holy Land' },
    meta: { id: 'PDF · Arab & latin', en: 'PDF · Arabic & transliteration' },
    price: null,
    tone: 'mint',
  },
  {
    id: 'gift-sajadah',
    category: 'gift',
    name: { id: 'Sajadah Haramain', en: 'Haramain Prayer Mat' },
    meta: { id: 'Dikirim dari Indonesia', en: 'Ships from Indonesia' },
    price: null,
    tone: 'mint',
  },
  {
    id: 'ebook-sejarah',
    category: 'ebook',
    name: { id: 'Sejarah Dua Masjid Suci', en: 'History of the Two Holy Mosques' },
    meta: { id: 'PDF · Bergambar', en: 'PDF · Illustrated' },
    price: null,
    tone: 'gold',
  },
  {
    id: 'gift-tasbih',
    category: 'gift',
    name: { id: 'Tasbih Kayu Kokka', en: 'Kokka Wood Prayer Beads' },
    meta: { id: 'Dikirim dari Indonesia', en: 'Ships from Indonesia' },
    price: null,
    tone: 'dark',
  },
];

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}
