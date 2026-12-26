import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths so the built site works at any URL, including GitHub Pages project sites.
  base: './',
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5173 },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2400,
  },
});
