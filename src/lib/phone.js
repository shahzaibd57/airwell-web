// Keep the configured local/international number; remove display separators only.
export function getCallLink(phone = '') {
  if (typeof phone !== 'string') return null;
  const number = phone.replace(/[\s().-]/g, '');
  return /^\+?\d{7,15}$/.test(number) ? `tel:${number}` : null;
}
