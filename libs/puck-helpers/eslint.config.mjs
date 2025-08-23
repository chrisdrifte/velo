import baseConfig from '../../eslint.config.mjs';
import { eslintEnvBan } from '../../eslint.env-ban.mjs';
import { eslintTests } from '../../eslint.tests.mjs';

export default [...baseConfig, ...eslintTests, ...eslintEnvBan];
