/** Rekaman audio dari portal v2 (dihosting pihak luar: archive.org & mp3quran.net). */
export interface Track {
  id: string;
  title: { id: string; en: string };
  artist: { id: string; en: string };
  duration: string;
  url: string;
  kind: 'adhan' | 'talbiyah' | 'quran';
}

export const TRACKS: Track[] = [
  {
    id: 'adzan-haram',
    title: { id: 'Adzan Masjidil Haram (Subuh)', en: 'Masjidil Haram Adhan (Fajr)' },
    artist: { id: 'Syekh Ali Ahmed Mullah · Maqam Hijaz', en: 'Sheikh Ali Ahmed Mullah · Maqam Hijaz' },
    duration: '3:42',
    url: 'https://ia801308.us.archive.org/20/items/AzanMakkah_201601/Azan%20Makkah.mp3',
    kind: 'adhan',
  },
  {
    id: 'adzan-nabawi',
    title: { id: 'Adzan Masjid Nabawi (Maghrib)', en: "Prophet's Mosque Adhan (Maghrib)" },
    artist: { id: 'Syekh Essam Bukhari · Maqam Rast', en: 'Sheikh Essam Bukhari · Maqam Rast' },
    duration: '3:18',
    url: 'https://ia800206.us.archive.org/22/items/AzaanMadina/Azaan_Madina.mp3',
    kind: 'adhan',
  },
  {
    id: 'talbiyah',
    title: { id: 'Gema Talbiyah Haji & Umrah', en: 'Talbiyah of Hajj & Umrah' },
    artist: { id: "Lantunan bersama jamaah di depan Ka'bah", en: 'Recited by pilgrims before the Kaaba' },
    duration: '2:45',
    url: 'https://ia800302.us.archive.org/1/items/Talbiyah_hajj/Talbiyah.mp3',
    kind: 'talbiyah',
  },
  {
    id: 'fatihah',
    title: { id: "Tilawah Al-Qur'an: Surah Al-Fatihah", en: 'Quran Recitation: Surah Al-Fatihah' },
    artist: { id: 'Syekh Dr. Abdul Rahman As-Sudais', en: 'Sheikh Dr. Abdul Rahman As-Sudais' },
    duration: '4:12',
    url: 'https://server11.mp3quran.net/sds/001.mp3',
    kind: 'quran',
  },
];
