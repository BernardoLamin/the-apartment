import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => ({
  base: './',
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    // o painel de quem joga só faz sentido na versão que registra o progresso
    rollupOptions: { input: loadEnv(mode, '.').VITE_PROGRESSO ? ['index.html', 'painel.html'] : ['index.html'] },
  },
}));
