import { defineConfig } from 'vite';
import { offlineBuch } from './pwa/vite-plugin-sw.ts';

// base './' → Build läuft aus jedem Unterordner (GitHub Pages /ShipIt-Advent/runde-3/)
export default defineConfig({
  base: './',
  plugins: [offlineBuch()],
  server: { host: '127.0.0.1', strictPort: true },
  preview: { host: '127.0.0.1', strictPort: true },
  build: { target: 'es2022', outDir: 'dist', assetsInlineLimit: 4096 },
});
