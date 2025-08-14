import { migrate } from './migrate.js';
import { populate } from './populate.js';

(async () => {
  await migrate();
  await populate();
})().catch((err) => {
  console.error('❌ failed:', err);
  process.exit(1);
});
