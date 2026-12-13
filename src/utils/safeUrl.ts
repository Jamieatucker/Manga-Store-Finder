/**
 * Allow only http(s) absolute URLs for untrusted OSM website tags.
 * Rejects javascript:, data:, and other dangerous schemes.
 */
export function sanitizeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^\/\//.test(trimmed) ? `https:${trimmed}` : trimmed;
    const url = new URL(withProtocol);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
}
