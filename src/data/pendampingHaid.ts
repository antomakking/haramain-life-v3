/** Panduan jamaah haid di Pendamping Umrah. Setiap butir fikih menyertakan rujukannya. */
import type { Bi } from './pendamping';

export interface HaidItem {
  text: Bi;
  /** Rujukan dalil / sumber. */
  ref?: Bi;
}
export interface HaidSection {
  id: 'boleh' | 'tunda' | 'ihram' | 'suci' | 'pulang';
  title: Bi;
  items: HaidItem[];
}

const same = (s: string): Bi => ({ id: s, en: s });
const KEMENAG: Bi = { id: 'Buku Saku Manasik Haji Perempuan, Kemenag RI 2020', en: 'Women’s Hajj Manasik Handbook, Indonesian Ministry of Religious Affairs, 2020' };

export const PANDUAN_HAID: HaidSection[] = [
  {
    id: 'boleh',
    title: { id: 'Tetap boleh dilakukan', en: 'Still allowed' },
    items: [
      {
        text: {
          id: 'Berihram dan berniat umrah di miqat. Mandi sunah ihram tetap dianjurkan. Jangan melewati miqat tanpa berniat bila Anda hendak berumrah.',
          en: 'Entering ihram and making the Umrah intention at the miqat. The sunnah ihram bath is still recommended. Do not pass the miqat without the intention if you mean to perform Umrah.',
        },
        ref: {
          id: 'Asma’ binti Umais yang sedang nifas diperintahkan Nabi ﷺ mandi, memakai pembalut, lalu berihram: HR. Muslim no. 1218',
          en: 'The Prophet ﷺ told Asma’ bint Umays, in postnatal bleeding, to bathe, use a pad and enter ihram: Muslim 1218',
        },
      },
      {
        text: { id: 'Membaca talbiyah, zikir, selawat, istigfar, dan doa.', en: 'Talbiyah, dhikr, salawat, seeking forgiveness and dua.' },
        ref: {
          id: '“Lakukanlah apa yang dilakukan orang yang berhaji, selain tawaf di Ka’bah sampai engkau suci”: HR. Bukhari no. 305 & 1650, Muslim no. 1211',
          en: '“Do what the pilgrim does, except tawaf of the House until you are pure”: Bukhari 305 & 1650, Muslim 1211',
        },
      },
      {
        text: {
          id: 'Sai, bila tawaf sudah selesai saat Anda masih suci. Setelah itu tahallul seperti biasa.',
          en: 'Sa’i, if you completed tawaf while still pure. Then tahallul as usual.',
        },
        ref: {
          id: 'Sai tidak mensyaratkan suci menurut empat mazhab (Al-Mughni 5/246); Buku Saku Manasik Haji Perempuan, Kemenag RI 2020',
          en: 'Purity is not a condition for sa’i in the four schools (al-Mughni 5/246); Women’s Hajj Manasik Handbook, Indonesian Ministry of Religious Affairs, 2020',
        },
      },
    ],
  },
  {
    id: 'tunda',
    title: { id: 'Ditunda sampai suci', en: 'Postponed until pure' },
    items: [
      {
        text: {
          id: 'Tawaf. Bila haid datang di tengah tawaf, hentikan tawaf Anda.',
          en: 'Tawaf. If menses starts during tawaf, stop.',
        },
        ref: same('HR. Bukhari no. 305 & 1650, Muslim no. 1211'),
      },
      {
        text: {
          id: 'Salat, termasuk dua rakaat setelah tawaf. Bila haid datang sesudah tawaf, lanjutkan langsung ke sai.',
          en: 'Prayer, including the two rak’ahs after tawaf. If menses starts after tawaf, go straight on to sa’i.',
        },
        ref: same('HR. Bukhari no. 304'),
      },
      {
        text: {
          id: 'Berdiam di dalam masjid. Mayoritas ulama melarangnya, jadi tunggulah di hotel sambil berzikir dan berdoa.',
          en: 'Staying inside the mosque. Most scholars do not allow it, so wait at the hotel with dhikr and dua.',
        },
        ref: KEMENAG,
      },
    ],
  },
  {
    id: 'ihram',
    title: { id: 'Selama menunggu', en: 'While waiting' },
    items: [
      {
        text: {
          id: 'Bila sudah berniat, Anda tetap dalam keadaan ihram dan larangan ihram tetap berlaku sampai tahallul. Jangan memotong rambut untuk mengakhiri ihram sebelum tawaf dan sai selesai.',
          en: 'If you have made the intention, you remain in ihram and its restrictions apply until tahallul. Do not cut your hair to end ihram before tawaf and sa’i are done.',
        },
      },
      {
        text: {
          id: 'Mandi dan berganti pakaian boleh. Gunakan sabun tanpa wewangian.',
          en: 'You may bathe and change clothes. Use unscented soap.',
        },
      },
      {
        text: {
          id: 'Darah di luar masa haid (istihadah) tidak menghalangi salat dan tawaf: bersihkan, pakai pembalut, lalu berwudu. Bila ragu itu haid atau istihadah, tanyakan pembimbing.',
          en: 'Bleeding outside the menstrual period (istihadah) does not prevent prayer and tawaf: clean up, use a pad and make wudu. If unsure which it is, ask your guide.',
        },
        ref: KEMENAG,
      },
    ],
  },
  {
    id: 'suci',
    title: { id: 'Setelah suci', en: 'Once you are pure' },
    items: [
      {
        text: {
          id: 'Mandi wajib, berwudu, lalu tawaf, sai, dan tahallul. Anda tidak perlu kembali ke miqat karena ihram Anda masih berlaku.',
          en: 'Take the obligatory bath, make wudu, then perform tawaf, sa’i and tahallul. No need to return to the miqat, as your ihram still stands.',
        },
      },
      {
        text: {
          id: 'Bila tawaf tadi terhenti di tengah, lebih hati-hati mengulanginya dari putaran pertama.',
          en: 'If your tawaf was interrupted, the more cautious choice is to restart from the first round.',
        },
      },
    ],
  },
  {
    id: 'pulang',
    title: { id: 'Bila jadwal pulang sudah dekat', en: 'If your departure is close' },
    items: [
      {
        text: {
          id: 'Segera beri tahu pembimbing. Jangan pulang begitu saja: selama belum tawaf, sai, dan tahallul, Anda masih dalam keadaan ihram.',
          en: 'Tell your guide right away. Do not simply go home: until tawaf, sa’i and tahallul are done you are still in ihram.',
        },
      },
      {
        text: {
          id: 'Tanyakan apakah kepulangan atau jadwal rombongan bisa diundur sampai Anda suci.',
          en: 'Ask whether your return or the group’s schedule can be moved until you are pure.',
        },
      },
      {
        text: {
          id: 'Tanyakan dokter rombongan tentang obat penunda haid. Minumlah hanya dengan resep dokter.',
          en: 'Ask the group doctor about medication that delays menses. Take it only on prescription.',
        },
        ref: KEMENAG,
      },
      {
        text: {
          id: 'Sampaikan bila saat berniat Anda mengucapkan syarat (“tempat tahallulku di mana Engkau menahanku”), karena hukumnya bisa berbeda.',
          en: 'Say so if you made a stipulation with your intention (“my place of release is where You hold me back”), as the ruling may differ.',
        },
        ref: same('HR. Bukhari no. 5089, Muslim no. 1207'),
      },
      {
        text: {
          id: 'Bila benar-benar tidak bisa menunggu, ulama berbeda pendapat. Mayoritas tetap mensyaratkan suci, Ibnu Taimiyah membolehkan tawaf karena darurat, dan mazhab Hanafi menilainya sah dengan membayar dam. Jangan memutuskan sendiri; ikuti arahan pembimbing.',
          en: 'If waiting is truly impossible, scholars differ. The majority still require purity, Ibn Taymiyyah allowed tawaf out of necessity, and the Hanafi school considers it valid with a compensatory sacrifice. Do not decide alone; follow your guide.',
        },
        ref: {
          id: 'Dibahas untuk tawaf ifadah dalam Buku Saku Manasik Haji Perempuan, Kemenag RI 2020; Fatawa Islamiyah 2/238',
          en: 'Discussed for tawaf al-ifadah in the Women’s Hajj Manasik Handbook, Indonesian Ministry of Religious Affairs, 2020; Fatawa Islamiyyah 2/238',
        },
      },
    ],
  },
];

const TUNDA_TAWAF: Bi = {
  id: 'Langkah ini ditunda sampai Anda suci. Tunggulah di hotel sambil memperbanyak zikir dan doa. Setelah suci dan mandi wajib, ketuk “Saya sudah suci”.',
  en: 'This step waits until you are pure. Stay at the hotel with plenty of dhikr and dua. After purity and the obligatory bath, tap “I am pure now”.',
};
const LEWATI_SALAT: Bi = {
  id: 'Salat tidak dikerjakan saat haid. Karena tawaf sudah selesai, Anda boleh langsung melanjutkan ke sai.',
  en: 'Prayer is not performed during menses. As your tawaf is complete, you may go straight on to sa’i.',
};

/** Alasan langkah ditahan saat haid, atau null bila langkah tetap boleh dikerjakan. */
export function haidHold(stepId: string, counts: Record<string, number>): Bi | null {
  if (stepId === 'shalat') return LEWATI_SALAT;
  if ((stepId === 'masuk' || stepId === 'thawaf') && (counts.thawaf ?? 0) < 7) return TUNDA_TAWAF;
  return null;
}
