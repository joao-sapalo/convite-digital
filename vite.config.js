import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 3000, rollupOptions: { input: { main: 'index.html', convites: 'convites.html', kit: 'kit.html', site: 'site.html', convite: 'convite.html', selo: 'selo.html', equipa: 'equipa.html', identidade: 'identidade.html' } } },
});
