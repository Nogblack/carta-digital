const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function randomToken(length = 6): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

/**
 * Generates a short, URL-safe slug based on the recipient name + random token.
 */
export function generateLetterSlug(recipient: string): string {
  const normalized = recipient
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 20);

  const prefix = normalized.length > 0 ? normalized : 'carta';
  return `${prefix}-${randomToken(6)}`;
}
