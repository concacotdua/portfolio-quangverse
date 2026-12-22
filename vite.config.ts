import { mountLocal } from './server/dev.mjs';
import footprint from './api/footprint.mjs';
import { notices } from './scripts/notices.mjs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    {
      name: 'reader-dev',
      configurePreviewServer(server) {
        // Static previews have no Vercel functions. Mirror only the published search index.
        server.middlewares.use('/api/read', async (req, res, next) => {
          if (req.url !== '/?format=list') return next();
          try {
            const { readFile } = await import('node:fs/promises');
            const { page } = await import('./api/read.mjs');
            const { published } = await import('./server/store.mjs');
            const seed = JSON.parse(await readFile('journal-runtime/seed.json', 'utf8'));
            res.setHeader('Content-Type', 'application/json');
            res.end(await page(published(seed), { format: 'list' }));
          } catch (error) {
            next(error);
          }
        });
        server.middlewares.use('/api/footprint', footprint);
      },
      configureServer(server) {
        mountLocal(
          server,
          loadEnv('development', server.config.root, 'LOCAL_STUDIO_').LOCAL_STUDIO_HASH,
          server.config.mode === 'studio-test' ? process.env.STUDIO_TEST_DIR : undefined,
        );

        server.middlewares.use('/api/footprint', footprint);
        server.middlewares.use((req, _res, next) => {
          if (
            /^\/(?:en\/)?journal(?:\/[a-z0-9-]+)?\/?(\?|$)/.test(req.url || '') ||
            /^\/(recruiter|vuatho|igeo|giong)\/?(\?|$)/.test(req.url || '')
          )
            req.url = '/index.html';
          next();
        });
      },
    },
    react(),
    tailwindcss(),
    notices(),
  ],
  server: {
    port: 5173,
    host: '127.0.0.1',
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.studio-local/**'] },
    watch: { ignored: ['**/.studio-local/**'] },
  },
  build: {
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/three/') || id.includes('/@react-three/')) {
            return 'three-vendor';
          }
          if (id.includes('/lenis/')) {
            return 'lenis';
          }
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});
