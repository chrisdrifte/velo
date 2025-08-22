import baseConfig from '../../eslint.config.mjs';
import playwright from 'eslint-plugin-playwright';

export default [
  ...baseConfig,
  {
    files: ['**/*.ts'],
    plugins: { playwright },
    rules: { ...playwright.configs['flat/recommended'].rules },
  },
  // Kill focused tests in CI
  {
    files: ['**/*.{spec,e2e}.ts'],
    rules: { 'playwright/no-focused-test': 'error' },
  },
];
