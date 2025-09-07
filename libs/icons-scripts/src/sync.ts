import { Sync } from './lib/classes/Sync.js';

const sync = new Sync();
sync.run().catch((error) => {
  console.error('Error generating icons:', error);
  process.exit(1);
});