// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Change this if the production domain is different.
  site: 'https://blackberry-py.dev',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  // Short and old URLs for the legal pages.
  redirects: {
    '/terms': '/terms-and-conditions',
    '/privacy': '/privacy-policy',
  },
});
