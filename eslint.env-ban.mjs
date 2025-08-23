export const eslintEnvBan = [
  {
    files: ['**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs}'],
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

export const eslintEnvBanOff = [
  {
    files: ['**/*'],
    rules: {
      'no-restricted-properties': 'off',
      'no-restricted-syntax': 'off',
    },
  },
];
