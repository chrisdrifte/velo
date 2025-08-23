import { defineClientEnv, nodeEnv } from '@velo/env';

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';

export default defineConfig(({}) => {
  const host = nodeEnv('HOST') ?? '0.0.0.0';
  const port = Number(nodeEnv('PORT') ?? 3000);

  return {
    base: '/',
    root: __dirname,
    cacheDir: '../../node_modules/.vite/apps/storefront',
    server: { host, port, strictPort: true },
    preview: { host, port, strictPort: true },
    define: defineClientEnv('VITE_'),
    plugins: [
      tanstackStart({
        customViteReactPlugin: true,
        target: 'node-server',
      }),
      react(),
      tailwindcss(),
    ],
    build: {
      outDir: './dist',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: { transformMixedEsModules: true },
      sourcemap: 'hidden',
    },
  };
});
