/**
 * Format tanggal bawaan browser (id-ID) menulis hari Ahad sebagai "Minggu"/"Min".
 * Haramain Life memakai "Ahad", jadi semua tanggal ber-hari dilewatkan ke sini.
 */
export const ahad = (s: string): string => s.replace(/\bMinggu\b/g, 'Ahad').replace(/\bMin\b/g, 'Ahad');
