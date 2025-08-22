import playwright from 'eslint-plugin-playwright';

export default [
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
