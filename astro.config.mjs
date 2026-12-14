// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const THANK_YOU_PAGES = ['/apply/received', '/contact/sent', '/fund/sponsor-sent', '/fund/thanks'];

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Change this if the production domain is different.
  site: 'https://blackberry-py.dev',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // Thank-you pages are noindex, so keep them out of the sitemap too.
      filter: (page) => !THANK_YOU_PAGES.includes(new URL(page).pathname.replace(/\/$/, '')),
    }),
  ],
  // Short and old URLs for the legal pages.
  redirects: {
    '/terms': '/terms-and-conditions',
    '/privacy': '/privacy-policy',
  },
});
