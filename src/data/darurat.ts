/**
 * Kontak darurat untuk jamaah di Arab Saudi.
 * Diverifikasi Desember 2026:
 * - 911/997/998/999: STC & pemberitaan resmi; 911 terpadu di Makkah, Madinah, Riyadh, Provinsi Timur.
 * - 1966 & +966 920002814: Kementerian Haji & Umrah (Pusat Layanan Jamaah, 24 jam, 11 bahasa).
 * - Hotline KJRI Jeddah, KBRI Riyadh, Direktorat PWNI: rilis Kemlu RI (Sept–Okt 2026).
 */
type LocalText = { id: string; en: string };

export type ContactGroup = 'saudi' | 'pilgrim' | 'ri';

export interface Contact {
  group: ContactGroup;
  name: LocalText;
  desc: LocalText;
  /** Nomor yang ditampilkan. */
  display: string;
  /** Nomor untuk tautan tel: (tanpa spasi). */
  tel: string;
  /** Bisa dihubungi lewat WhatsApp. */
  wa?: boolean;
  /** Warna penanda: merah untuk darurat nyawa. */
  urgent?: boolean;
}

export const CONTACTS: Contact[] = [
  {
    group: 'saudi',
    name: { id: 'Darurat Terpadu', en: 'Unified Emergency' },
    desc: {
      id: 'Polisi, ambulans, pemadam — Makkah, Madinah, Riyadh, Provinsi Timur',
      en: 'Police, ambulance, fire — Makkah, Madinah, Riyadh, Eastern Province',
    },
    display: '911',
    tel: '911',
    urgent: true,
  },
  {
    group: 'saudi',
    name: {
      id: 'Ambulans (Bulan Sabit Merah)',
      en: 'Ambulance (Red Crescent)',
    },
    desc: {
      id: 'Darurat medis di seluruh Arab Saudi',
      en: 'Medical emergencies across Saudi Arabia',
    },
    display: '997',
    tel: '997',
    urgent: true,
  },
  {
    group: 'saudi',
    name: { id: 'Pertahanan Sipil', en: 'Civil Defense' },
    desc: { id: 'Kebakaran, banjir, penyelamatan', en: 'Fire, floods, rescue' },
    display: '998',
    tel: '998',
  },
  {
    group: 'saudi',
    name: { id: 'Polisi', en: 'Police' },
    desc: {
      id: 'Kehilangan, pencurian, keamanan (di luar wilayah 911)',
      en: 'Loss, theft, security (outside 911 regions)',
    },
    display: '999',
    tel: '999',
  },
  {
    group: 'pilgrim',
    name: {
      id: 'Pusat Layanan Jamaah (Kemenhaj Saudi)',
      en: 'Pilgrim Care Center (Ministry of Hajj)',
    },
    desc: {
      id: 'Pertanyaan, bantuan & pengaduan umrah, 24 jam, 11 bahasa. Dari SIM Saudi.',
      en: 'Umrah questions, help & complaints, 24/7, 11 languages. From a Saudi SIM.',
    },
    display: '1966',
    tel: '1966',
  },
  {
    group: 'pilgrim',
    name: {
      id: 'Pusat Layanan Jamaah — nomor internasional',
      en: 'Pilgrim Care Center — international',
    },
    desc: {
      id: 'Layanan yang sama bila memakai SIM Indonesia (roaming)',
      en: 'Same service when using a foreign SIM (roaming)',
    },
    display: '+966 92 000 2814',
    tel: '+966920002814',
  },
  {
    group: 'ri',
    name: { id: 'Hotline KJRI Jeddah', en: 'Indonesian Consulate Jeddah' },
    desc: {
      id: 'Wilayah kerja Makkah, Madinah & Jeddah — kehilangan paspor, tersesat, sakit, ditahan',
      en: 'Covers Makkah, Madinah & Jeddah — lost passport, lost, ill, detained',
    },
    display: '+966 50 360 9667',
    tel: '+966503609667',
    wa: true,
  },
  {
    group: 'ri',
    name: { id: 'Hotline KBRI Riyadh', en: 'Indonesian Embassy Riyadh' },
    desc: { id: 'Riyadh & Provinsi Timur', en: 'Riyadh & Eastern Province' },
    display: '+966 56 917 3990',
    tel: '+966569173990',
    wa: true,
  },
  {
    group: 'ri',
    name: {
      id: 'Hotline Pelindungan WNI Kemlu',
      en: 'Indonesian MFA Citizen Protection',
    },
    desc: {
      id: 'Direktorat Pelindungan WNI, Jakarta',
      en: 'Directorate of Citizen Protection, Jakarta',
    },
    display: '+62 812 9007 0027',
    tel: '+6281290070027',
    wa: true,
  },
];

export const PEDULI_WNI_URL = 'https://peduliwni.kemlu.go.id';
