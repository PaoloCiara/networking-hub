import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

// Vite builds only the renderer. main.js, preload.js, db.js and services/
// stay plain CommonJS that Electron loads directly.
export default defineConfig({
  root: 'renderer',
  base: './', // the packaged app loads index.html over file://
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./renderer/src', import.meta.url)) },
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  build: {
    outDir: '../renderer-dist',
    emptyOutDir: true,
    target: 'chrome140',
  },
});
