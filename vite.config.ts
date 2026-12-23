import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  /* caminhos relativos: a pasta dist funciona em qualquer endereço */
  base: './',
  build: {
    chunkSizeWarningLimit: 1700,
    /* as duas fontes (28 KB cada) vão dentro do CSS: o texto já nasce com a letra certa */
    assetsInlineLimit: 40_000,
  },
});
