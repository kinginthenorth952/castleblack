export function resolveWhatsAppUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (/^(wa\.me|chat\.whatsapp\.com|whatsapp\.com|t\.me)\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  let digits = trimmed.replace(/[^0-9]/g, '');
  if (!digits) return null;

  // Normalize Pakistani local format (03XXXXXXXXX -> 923XXXXXXXXX)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = `92${digits.slice(1)}`;
  }

  return `https://wa.me/${digits}`;
}
