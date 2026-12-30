// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import markdownPages from './integrations/markdown-pages.mjs';

const base = '/declatering';

// https://astro.build/config
export default defineConfig({
  site: 'https://przemekmiros.github.io',
  base,
  trailingSlash: 'always',
  integrations: [sitemap(), markdownPages()],
  vite: {
    plugins: [
      tailwindcss(),
      {
        name: 'dev-favicon',
        configureServer(server) {
          // Handle browser favicon probes before Astro checks the base path.
          server.httpServer?.prependListener('request', (req) => {
            if (req.url?.split('?')[0] === '/favicon.ico') {
              req.url = base + req.url;
            }
          });
        },
      },
    ],
  },
});
