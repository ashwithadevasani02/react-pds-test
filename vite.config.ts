import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The Auto Replicator keeps its settings in the Prototyping Studio's .env, two folders up.
// Read it here (Node side only) so the secret is added by the proxy and never reaches the browser.
const STUDIO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

// `base` matches the GitHub Pages project URL:
// https://ozgurvatandas.github.io/admin-dashboard-react/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, STUDIO_ROOT, 'REPLICATE_'), ...loadEnv(mode, process.cwd(), 'REPLICATE_') };
  const replicatorUrl = env.REPLICATE_URL || 'http://127.0.0.1:5110';

  // `python -m agents.replicator serve` listens on 5110. Only /api/replicate is forwarded.
  const replicatorProxy = {
    '/api/replicate': {
      target: replicatorUrl,
      changeOrigin: true,
      headers: env.REPLICATE_SECRET ? { 'X-Replicate-Secret': env.REPLICATE_SECRET } : {},
    },
  };

  return {
    base: '/',
    plugins: [react(), tailwindcss()],
    server: { proxy: replicatorProxy },
    preview: { proxy: replicatorProxy },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
      css: false,
    },
  };
});
