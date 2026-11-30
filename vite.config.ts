import { defineConfig } from 'vite';

export default defineConfig({
  root: 'legacy',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
