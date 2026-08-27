// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://hyverr.fr',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Préchargement au survol : « viewport » ferait précharger toute la colonne
  // de liens du pied de page dès qu'elle apparaît.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
