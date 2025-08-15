import { defineConfig } from 'vite';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';

export default defineConfig(({ mode }) => {
  const rawBase = process.env.BASE_PATH || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const host = process.env.HOST ?? '0.0.0.0';
  const port = Number(process.env.PORT ?? 3000);

  return {
    base,
    root: __dirname,
    cacheDir: '../../node_modules/.vite/apps/storefront',
    server: { host, port, strictPort: true },
    preview: { host, port, strictPort: true },
    define: {
      'import.meta.env.VITE_BASE_PATH': JSON.stringify(base),
      'process.env.NODE_ENV': JSON.stringify(
        mode === 'production' ? 'production' : 'development'
      ),
    },
    plugins: [
      nxViteTsPaths(),
      tanstackStart({ target: 'node-server' }),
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
