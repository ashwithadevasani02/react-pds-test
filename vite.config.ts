import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `base` matches the GitHub Pages project URL:
// https://ozgurvatandas.github.io/admin-dashboard-react/
export default defineConfig({
  base: '/admin-dashboard-react/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: false,
  },
});
