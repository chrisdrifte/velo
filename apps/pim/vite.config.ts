/// <reference types="vitest" />

import { define } from './vite.env.gen.js';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import webpackStatsPlugin from 'rollup-plugin-webpack-stats';

export default defineConfig(({ mode }) => {
  const host = process.env.HOST ?? '0.0.0.0';
  const port = Number(process.env.PORT ?? 3000);

  return {
    base: '/',
    root: __dirname,
    cacheDir: '../../node_modules/.vite/apps/pim',
    server: {
      host,
      port,
      strictPort: true,
    },
    preview: {
      host,
      port,
      strictPort: true,
    },
    define: define(mode),
    plugins: [
      tanstackRouter({ target: 'react', autoCodeSplitting: true }), // before react
      react(),
      tailwindcss(),
      webpackStatsPlugin(),
    ],
    build: {
      outDir: './dist',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: { transformMixedEsModules: true },
    },
    test: {
      watch: false,
      globals: true,
      environment: 'jsdom',
      include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      reporters: ['default'],
      coverage: {
        reportsDirectory: './test-output/vitest/coverage',
        provider: 'v8' as const,
      },
    },
  };
});
