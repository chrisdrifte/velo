import { migrate } from './migrate.js';
import { populateTest } from './populate-test.js';

(async () => {
  await migrate();
  await populateTest();
})().catch((err) => {
  console.error('❌ failed:', err);
  process.exit(1);
});
