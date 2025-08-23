import {} from '../../eslint.env-ban.mjs';

import baseConfig from '../../eslint.config.mjs';
import { eslintTests } from '../../eslint.tests.mjs';

export default [...baseConfig, ...eslintTests];
