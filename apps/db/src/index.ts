import { Client } from 'pg';
import { MigrationRunner } from './classes/MigrationRunner.js';
import { PopulateRunner } from './classes/PopulateRunner.js';
import path from 'node:path';

(async () => {
  const credentials = {
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };

  const migrationClient = new Client({
    ...credentials,
    application_name: '@velo/db:MigrationRunner',
  });

  await new MigrationRunner(migrationClient, {
    migrationsDir: path.resolve(
      process.cwd(),
      process.env.MIGRATIONS_DIR || 'migrations'
    ),
  }).run();

  const populateClient = new Client({
    ...credentials,
    application_name: '@velo/db:PopulateRunner',
  });

  await new PopulateRunner(populateClient, {
    dataDir: process.env.DATA_DIR
      ? path.resolve(process.env.DATA_DIR)
      : path.resolve(__dirname, 'sampledata'),
  }).run();
})().catch((err) => {
  console.error('❌ failed:', err);
  process.exit(1);
});
