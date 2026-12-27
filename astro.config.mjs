// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import markdownPages from './integrations/markdown-pages.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://przemekmiros.github.io',
  base: '/declatering',
  trailingSlash: 'always',
  integrations: [sitemap(), markdownPages()],
  vite: {
    plugins: [tailwindcss()],
  },
});
