export const eslintEnvBan = [
  {
    files: ['**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs}'],
    ignores: ['**/vite.config.*'],
    rules: {
      // Ban direct process.env
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message: 'Use @velo/env instead of process.env.',
        },
      ],
      // Ban direct import.meta.env
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'MemberExpression[object.type="MetaProperty"][property.name="env"]',
          message: 'Use @velo/env instead of import.meta.env.',
        },
      ],
    },
  },
];
