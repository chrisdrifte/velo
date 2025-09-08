import { NxAppWebpackPlugin } from '@nx/webpack/app-plugin.js';
import { TsconfigPathsPlugin } from 'tsconfig-paths-webpack-plugin';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
  target: 'node',
  output: {
    path: path.join(__dirname, 'dist'),
    filename: 'index.js',
    clean: true,
  },
  resolve: {
    extensions: ['.ts', '.js', '.json'],
    plugins: [
      new TsconfigPathsPlugin({
        configFile: path.resolve(__dirname, '../../tsconfig.base.json'),
        extensions: ['.ts', '.js'],
      }),
    ],
  },
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/index.ts',
      tsConfig: './tsconfig.app.json',
      optimization: false,
      outputHashing: 'none',
      generatePackageJson: false,
      assets: [
        {
          input: 'apps/db/src/migrations',
          glob: '**/*',
          output: 'migrations',
        },
        {
          input: 'apps/db/src/seed',
          glob: '**/*',
          output: 'seed',
        },
        {
          input: 'apps/db',
          glob: 'package-dist.json',
          output: 'package.json',
        },
      ],
    }),
  ],
  externalsPresets: { node: true },
};