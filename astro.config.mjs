import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Canonical production origin — powers canonical URLs and the sitemap.
  site: 'https://thelevihenry.com',
  // 'file' format emits /about.html served at /about — clean URLs that match
  // the current site and the function redirects (/gtm-field-manual, /contact).
  build: { format: 'file' },
  integrations: [
    react(),
    sitemap({
      // Keep the gated/utility/noindex pages out of the sitemap. This list must
      // stay in sync with every page that sets `noindex` in its <Base>, so the
      // sitemap never advertises a URL we've told search engines to ignore.
      filter: (page) =>
        ![
          '/gtm-field-manual',
          '/book-discovery',
          '/ebook-thanks',
          '/email-signature',
          '/build-with-ai/thank-you',
          '/demo',
          '/welcome',
          '/masterclass-welcome',
          '/free-sdr-training/watch',
          '/free-sdr-training',
        ].some((p) => page.replace(/\/$/, '').endsWith(p)),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
