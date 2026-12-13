import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { CONTENT_SECURITY_POLICY } from './src/csp';
import { SITE_BASE_PATH } from './src/siteBase';

function securityHeadersPlugin(): Plugin {
  return {
    name: 'manga-security-headers',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // Avoid breaking Vite HMR in `npm run dev`; inject CSP meta for production builds / Pages.
        if (ctx.server) return html;
        const meta = `    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />\n`;
        return html.replace('<meta name="theme-color"', `${meta}    <meta name="theme-color"`);
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        next();
      });
    },
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        next();
      });
    },
  };
}

export default defineConfig({
  // Absolute project path — required for iOS home-screen PWAs on GitHub Pages.
  // Relative "./" start URLs resolve to jamieatucker.github.io/ (404) on install.
  base: SITE_BASE_PATH,
  plugins: [react(), tailwindcss(), securityHeadersPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
  },
});
