import { dataDir, libsDir } from './config/config.js';

import { Sync } from './classes/Sync.js';

new Sync(libsDir, dataDir).down();
