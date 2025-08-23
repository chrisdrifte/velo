import baseConfig from '../../eslint.config.mjs';
import { eslintEnvBanOff } from '../../eslint.env-ban.mjs';

export default [...baseConfig, ...eslintEnvBanOff];
