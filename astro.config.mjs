// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://hyverr.fr',
  integrations: [
    sitemap({ filter: (page) => !page.includes('/merci/') }),
  ],
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Préchargement au survol : « viewport » ferait précharger toute la colonne
  // de liens du pied de page dès qu'elle apparaît.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
