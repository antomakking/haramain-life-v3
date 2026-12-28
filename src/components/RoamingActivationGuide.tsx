/**
 * Panduan umum mengaktifkan & memakai paket roaming setibanya di Arab Saudi.
 * Ditampilkan di halaman pesanan setelah transaksi sukses (pembayaran diterima
 * atau paket sudah aktif), diawali gambar panduan menyalakan Roaming Data.
 * Isi sengaja umum (berlaku semua operator); bagian khusus operator hanya
 * menyebut aplikasi resmi dan kode yang terverifikasi dari situs operator.
 */
import { useState } from 'react';
import { ChevronDown, Maximize2, PlaneLanding, Smartphone, Wifi } from 'lucide-react';
import { pick } from '../i18n';

type Lang = 'id' | 'en';
type T = { id: string; en: string };

const OPERATOR_TIP: Record<string, T> = {
  Telkomsel: {
    id: 'Cek sisa kuota di aplikasi MyTelkomsel atau tekan *266*6*1#.',
    en: 'Check remaining quota in the MyTelkomsel app or dial *266*6*1#.',
  },
  'by.U': {
    id: 'Cek sisa kuota di aplikasi by.U.',
    en: 'Check remaining quota in the by.U app.',
  },
  Indosat: {
    id: 'Cek sisa kuota di aplikasi myIM3.',
    en: 'Check remaining quota in the myIM3 app.',
  },
  Tri: {
    id: 'Cek sisa kuota di aplikasi bima+.',
    en: 'Check remaining quota in the bima+ app.',
  },
  XL: {
    id: 'Cek sisa kuota di aplikasi myXL.',
    en: 'Check remaining quota in the myXL app.',
  },
};

const GUIDE_IMG = '/roaming/panduan-roaming-data.webp';

const SECTIONS: { icon: typeof Wifi; title: T; steps: T[] }[] = [
  {
    icon: Smartphone,
    title: { id: 'Sebelum berangkat', en: 'Before you fly' },
    steps: [
      {
        id: 'Pastikan kartu yang dipakai adalah nomor yang terdaftar di pesanan ini, dan kartu tidak dilepas dari HP.',
        en: 'Make sure the SIM in your phone is the number on this order, and keep it in the phone.',
      },
      {
        id: 'Matikan pembaruan aplikasi otomatis dan backup foto/video otomatis lewat data seluler agar kuota tidak cepat habis.',
        en: 'Turn off automatic app updates and photo/video backup over mobile data so your quota lasts.',
      },
      {
        id: 'Jangan membeli paket roaming lain untuk nomor yang sama selama paket ini berjalan.',
        en: 'Do not buy another roaming package for the same number while this one is running.',
      },
    ],
  },
  {
    icon: PlaneLanding,
    title: { id: 'Setibanya di Arab Saudi', en: 'When you land in Saudi Arabia' },
    steps: [
      {
        id: 'Matikan Mode Pesawat. Jika sinyal belum muncul, nyalakan lalu matikan lagi Mode Pesawat, atau mulai ulang HP.',
        en: 'Turn off Airplane Mode. If there is no signal yet, toggle Airplane Mode on and off again, or restart the phone.',
      },
      {
        id: 'Nyalakan Data Seluler dan Data Roaming. Android: Setelan → Koneksi / Jaringan seluler → Data roaming. iPhone: Pengaturan → Seluler → Pilihan Data Seluler → Roaming Data.',
        en: 'Turn on Mobile Data and Data Roaming. Android: Settings → Connections / Mobile network → Data roaming. iPhone: Settings → Cellular → Cellular Data Options → Data Roaming.',
      },
      {
        id: 'HP dual SIM: pilih kartu roaming sebagai kartu untuk data seluler.',
        en: 'Dual-SIM phones: choose the roaming SIM as the mobile-data SIM.',
      },
      {
        id: 'Tunggu beberapa menit sampai nama jaringan Saudi (STC, Mobily, atau Zain) tampil dan internet tersambung.',
        en: 'Wait a few minutes until a Saudi network name (STC, Mobily or Zain) appears and data connects.',
      },
    ],
  },
  {
    icon: Wifi,
    title: { id: 'Jika internet belum jalan', en: 'If data still does not work' },
    steps: [
      {
        id: 'Pilih jaringan secara manual: Setelan → Jaringan seluler → Operator jaringan → matikan "Pilih otomatis" → pilih STC, Mobily, atau Zain. Jika satu gagal, coba yang lain.',
        en: 'Select the network manually: Settings → Mobile network → Network operators → turn off "Select automatically" → choose STC, Mobily or Zain. If one fails, try another.',
      },
      {
        id: 'Periksa APN: buka Setelan → Jaringan seluler → Nama Titik Akses, lalu pilih "Reset ke default" agar kembali ke pengaturan bawaan operator.',
        en: 'Check the APN: Settings → Mobile network → Access Point Names, then choose "Reset to default" to restore the operator settings.',
      },
      {
        id: 'Masih belum bisa? Hubungi admin lewat tombol WhatsApp di bawah dan sebutkan kode pesanan Anda.',
        en: 'Still not working? Contact an admin with the WhatsApp button below and mention your order code.',
      },
    ],
  },
];

export function RoamingActivationGuide({ operator, lang }: { operator: string; lang: Lang }) {
  const [open, setOpen] = useState(0);
  const tip = OPERATOR_TIP[operator];

  return (
    <section className="flex flex-col gap-2">
      <h2 className="m-0 text-base font-extrabold">{lang === 'id' ? 'Cara aktivasi di Tanah Suci' : 'How to activate in the Holy Land'}</h2>
      <figure className="m-0 overflow-hidden rounded-[18px] border border-line bg-white">
        <a href={GUIDE_IMG} target="_blank" rel="noopener noreferrer" className="relative block">
          <img
            src={GUIDE_IMG}
            width={1024}
            height={1024}
            loading="lazy"
            decoding="async"
            alt={
              lang === 'id'
                ? 'Panduan bergambar menyalakan Roaming Data. Android: buka Pengaturan, pilih Jaringan & Internet, lalu aktifkan Roaming Data. iPhone: buka Pengaturan, pilih Seluler, lalu aktifkan Roaming Data.'
                : 'Picture guide to turning on Data Roaming. Android: open Settings, choose Network & Internet, then turn on Data Roaming. iPhone: open Settings, choose Cellular, then turn on Data Roaming.'
            }
            className="block h-auto w-full"
          />
          <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold text-white">
            <Maximize2 aria-hidden size={12} /> {lang === 'id' ? 'Perbesar' : 'Enlarge'}
          </span>
        </a>
        <figcaption className="flex flex-col gap-1 px-4 py-3 text-[13px] leading-relaxed text-ink">
          <b>{lang === 'id' ? 'Nyalakan Roaming Data di HP' : 'Turn on Data Roaming on your phone'}</b>
          <span>
            <b>Android:</b>{' '}
            {lang === 'id'
              ? 'Pengaturan → Jaringan & Internet → Jaringan Seluler → aktifkan Roaming Data.'
              : 'Settings → Network & Internet → Mobile network → turn on Data Roaming.'}
          </span>
          <span>
            <b>iPhone:</b>{' '}
            {lang === 'id'
              ? 'Pengaturan → Seluler → gulir ke bawah → aktifkan Roaming Data.'
              : 'Settings → Cellular → scroll down → turn on Data Roaming.'}
          </span>
        </figcaption>
      </figure>
      {SECTIONS.map((s, i) => {
        const Icon = s.icon;
        const isOpen = open === i;
        return (
          <div key={i} className="overflow-hidden rounded-[18px] border border-line bg-white">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 py-3.5 text-left"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#E7EFE9] text-pine">
                <Icon aria-hidden size={18} />
              </span>
              <span className="flex-1 text-sm font-extrabold text-ink">{pick(s.title, lang)}</span>
              <ChevronDown aria-hidden size={18} className={`text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <ol className="m-0 flex list-none flex-col gap-2.5 px-4 pb-4 pl-4">
                {s.steps.map((st, j) => (
                  <li key={j} className="flex gap-3 text-[13px] leading-relaxed text-ink">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-gold">{j + 1}</span>
                    <span>{pick(st, lang)}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        );
      })}
      {tip && (
        <p className="m-0 rounded-xl bg-[#FFF1D6] px-3 py-2 text-xs text-[#5C3D00]">
          <b>{operator}:</b> {pick(tip, lang)}
        </p>
      )}
    </section>
  );
}
