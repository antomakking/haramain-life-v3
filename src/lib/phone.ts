/** Rapikan no. HP: buang spasi, tanda hubung, titik, kurung. Hasil: "+62812…" atau "0812…". */
export function normalizePhone(input: string): string {
  return input.trim().replace(/[^0-9+]/g, '').replace(/(?!^)\+/g, '');
}

/** Valid bila 8–15 digit, boleh diawali "+". Sama dengan aturan di database. */
export function isValidPhone(input: string): boolean {
  return /^\+?[0-9]{8,15}$/.test(normalizePhone(input));
}

/** Tautan WhatsApp: 0812… → 62812…, +62812… → 62812…. */
export function whatsappUrl(phone: string): string {
  let d = normalizePhone(phone).replace(/^\+/, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  return `https://wa.me/${d}`;
}
