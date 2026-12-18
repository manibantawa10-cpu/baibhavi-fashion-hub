// wa.me accepts an international phone number without the plus sign or spacing.
// Blank or invalid configuration must not produce a clickable link.
export function normalizeWhatsAppNumber(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const compact = value.trim().replace(/[\s()-]/g, '');
  if (!/^\+?[1-9]\d{7,14}$/.test(compact)) return null;
  return compact.replace(/^\+/, '');
}

export function whatsappChatUrl(value: unknown): string | null {
  const number = normalizeWhatsAppNumber(value);
  if (!number) return null;
  const message = 'Hello Baibhavi Fashion Hub! I would like to know more about your products.';
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
