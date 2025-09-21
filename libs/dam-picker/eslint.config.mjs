import baseConfig from '../../eslint.config.mjs';
import { eslintEnvBan } from '../../eslint.env-ban.mjs';
import { eslintTests } from '../../eslint.tests.mjs';
import nx from '@nx/eslint-plugin';

export default [
  ...baseConfig,
  ...nx.configs['flat/react'],
  ...eslintTests,
  ...eslintEnvBan,
];
