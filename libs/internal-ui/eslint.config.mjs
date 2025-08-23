import baseConfig from '../../eslint.config.mjs';
import { eslintEnvBan } from '../../eslint.env-ban.mjs';
import { eslintTests } from '../../eslint.tests.mjs';
import nx from '@nx/eslint-plugin';
import storybook from 'eslint-plugin-storybook';

export default [
  ...baseConfig,
  ...nx.configs['flat/react'],
  ...storybook.configs['flat/recommended'], // For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
  ...eslintTests,
  ...eslintEnvBan,
];
