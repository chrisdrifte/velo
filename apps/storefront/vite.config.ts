import Sonda from 'sonda/vite';
import { define } from './vite.env.gen.js';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';

export default defineConfig(({ mode }) => {
  const host = process.env.HOST ?? '0.0.0.0';
  const port = Number(process.env.PORT ?? 3000);

  let build = 'production';

  if (mode === 'development') {
    build = 'development';
  }

  let analyze = false;

  if (mode === 'analyze') {
    analyze = true;
  }

  return {
    base: '/',
    root: __dirname,
    cacheDir: '../../node_modules/.vite/apps/storefront',
    server: { host, port, strictPort: true },
    preview: { host, port, strictPort: true },
    define: define(build),
    plugins: [
      tanstackStart({
        customViteReactPlugin: true,
        target: 'node-server',
      }),
      react(),
      tailwindcss(),
      Sonda(
        analyze
          ? { format: 'html', open: true, gzip: true }
          : {
              format: 'json',
              open: false,
              gzip: true,
            },
      ),
    ],
    build: {
      outDir: './dist',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: { transformMixedEsModules: true },
      sourcemap: true,
    },
    ssr: {
      noExternal: ['@velo/puck-helpers'],
    },
  };
});
