import { defineConfig } from 'vite';

// base './' → Build läuft aus jedem Unterordner (GitHub Pages /ShipIt-Advent/runde-1/, itch.io)
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', strictPort: true },
  preview: { host: '127.0.0.1', strictPort: true },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1500,
    // Vite 8 (rolldown): manualChunks muss eine Funktion sein
    rollupOptions: { output: { manualChunks: (id: string) => (id.includes('node_modules/three') ? 'three' : undefined) } },
  },
});
