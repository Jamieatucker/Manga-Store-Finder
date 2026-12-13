/** Content-Security-Policy for Manga Store Finder (Pages + preview). */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://tile.openstreetmap.org https://a.tile.openstreetmap.org https://b.tile.openstreetmap.org https://c.tile.openstreetmap.org",
  "font-src 'self' https://fonts.gstatic.com data:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "script-src 'self'",
  [
    "connect-src 'self'",
    'https://nominatim.openstreetmap.org',
    'https://overpass.osm.ch',
    'https://maps.mail.ru',
    'https://overpass-api.de',
    'https://lz4.overpass-api.de',
    'https://overpass.kumi.systems',
    'https://*.tile.openstreetmap.org',
  ].join(' '),
  'upgrade-insecure-requests',
].join('; ');
