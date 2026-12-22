import footprint from './api/footprint.mjs';
import { notices } from './scripts/notices.mjs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    {
      name: 'reader-dev',
      configurePreviewServer(server) {
        server.middlewares.use('/api/footprint', footprint);
      },
      configureServer(server) {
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
