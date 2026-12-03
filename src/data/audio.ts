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
    artist: { id: 'Syekh Ali Ahmed Mullah', en: 'Sheikh Ali Ahmed Mullah' },
    duration: '4:02',
    url: 'https://archive.org/download/MakkahFajrAdhan6913SheikhAliMullah/Makkah%20Fajr%20Adhan%206-9-13%20Sheikh%20Ali%20Mullah.mp3',
    kind: 'adhan',
  },
  {
    id: 'adzan-nabawi',
    title: { id: 'Adzan Masjid Nabawi (Ashar)', en: "Prophet's Mosque Adhan (Asr)" },
    artist: { id: 'Syekh Abdulmajid As-Surayhi', en: 'Sheikh Abdulmajeed Al-Surayhi' },
    duration: '3:29',
    url: 'https://archive.org/download/MadinahAsrAdhan2913SheikhSurayhi/Madinah%20Asr%20Adhan%202-9-13%20Sheikh%20Surayhi.mp3',
    kind: 'adhan',
  },
  {
    id: 'talbiyah',
    title: { id: 'Gema Talbiyah Haji & Umrah', en: 'Talbiyah of Hajj & Umrah' },
    artist: { id: 'Syekh Ali Ahmed Mullah', en: 'Sheikh Ali Ahmed Mullah' },
    duration: '1:06',
    url: 'https://archive.org/download/TalbiyahByMuadhinsOfHaramain/Talbiyah.mp3',
    kind: 'talbiyah',
  },
  {
    id: 'fatihah',
    title: { id: "Tilawah Al-Qur'an: Surah Al-Fatihah", en: 'Quran Recitation: Surah Al-Fatihah' },
    artist: { id: 'Syekh Dr. Abdul Rahman As-Sudais', en: 'Sheikh Dr. Abdul Rahman As-Sudais' },
    duration: '0:36',
    url: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/001.mp3',
    kind: 'quran',
  },
];
