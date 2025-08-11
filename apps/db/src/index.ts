import { migrate } from './migrate';
import { populateTest } from './populate-test';

(async () => {
  await migrate();
  await populateTest();
})().catch((err) => {
  console.error('❌ failed:', err);
  process.exit(1);
});
