/**
 * Haramain Life: salin bukti transfer baru ke Google Drive (tiap menit).
 * Cara pasang: docs/BUKTI-DRIVE.md. Jalankan fungsi `pasang` satu kali.
 */
const ALAMAT = 'https://haramainlife.com/api/bukti-drive';
const NAMA_FOLDER = 'Bukti Transfer Haramain Life';

/** Jalankan sekali: membuat folder privat, token, dan jadwal tiap menit. Aman dijalankan ulang. */
function pasang() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('TOKEN')) p.setProperty('TOKEN', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  if (!p.getProperty('MULAI')) p.setProperty('MULAI', new Date().toISOString());
  if (!p.getProperty('FOLDER')) p.setProperty('FOLDER', DriveApp.createFolder(NAMA_FOLDER).getId());

  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'salinBukti')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('salinBukti').timeBased().everyMinutes(1).create();

  console.log('Folder Drive: ' + DriveApp.getFolderById(p.getProperty('FOLDER')).getUrl());
  console.log('Isi BUKTI_DRIVE_TOKEN di Vercel dengan: ' + p.getProperty('TOKEN'));
}

/** Dipanggil otomatis tiap menit. */
function salinBukti() {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(1000)) return; // putaran sebelumnya masih berjalan
  try {
    const p = PropertiesService.getScriptProperties();
    const mulai = Date.parse(p.getProperty('MULAI'));
    const terakhir = Date.parse(p.getProperty('TERAKHIR') || p.getProperty('MULAI'));
    // Mundur 2 menit agar tidak ada yang terlewat; berkas yang sudah ada dilewati.
    const since = new Date(Math.max(mulai, terakhir - 2 * 60 * 1000)).toISOString();

    const res = UrlFetchApp.fetch(ALAMAT + '?since=' + encodeURIComponent(since), {
      headers: { Authorization: 'Bearer ' + p.getProperty('TOKEN') },
      muteHttpExceptions: true,
    });
    if (res.getResponseCode() !== 200) throw new Error('Aplikasi menjawab ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));

    const items = JSON.parse(res.getContentText()).items;
    const induk = DriveApp.getFolderById(p.getProperty('FOLDER'));
    items.forEach((it) => {
      if (it.url) {
        const folder = subfolder(induk, it.jenis);
        // it.berkas diawali kode pesanan dan unik per unggahan.
        const nama = it.nama.replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim() + ' - ' + it.berkas;
        if (!folder.getFilesByName(nama).hasNext()) {
          folder.createFile(UrlFetchApp.fetch(it.url).getBlob().setName(nama));
        }
      }
      // Dicatat per berkas: bila gagal di tengah, putaran berikutnya melanjutkan dari sini.
      p.setProperty('TERAKHIR', it.waktu);
    });
  } finally {
    kunci.releaseLock();
  }
}

function subfolder(induk, nama) {
  const ada = induk.getFoldersByName(nama);
  return ada.hasNext() ? ada.next() : induk.createFolder(nama);
}
