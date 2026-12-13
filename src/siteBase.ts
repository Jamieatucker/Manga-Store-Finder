/** GitHub Pages project path — must match vite `base` and live URL. */
export const SITE_BASE_PATH = '/Manga-Store-Finder/';

/** Canonical origin for the published GitHub Pages site. */
export const SITE_ORIGIN = 'https://jamieatucker.github.io';

/** Full site URL including trailing slash (scope / install base). */
export const SITE_SCOPE_URL = `${SITE_ORIGIN}${SITE_BASE_PATH}`;

/**
 * iOS Home Screen launches are unreliable with directory URLs and path-only
 * start_url values on project Pages sites. Pin the explicit document.
 */
export const SITE_START_URL = `${SITE_SCOPE_URL}index.html`;
