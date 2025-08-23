import { Client } from 'pg';
import { MigrationRunner } from './classes/MigrationRunner.js';
import { PopulateRunner } from './classes/PopulateRunner.js';
import { nodeEnv } from '@velo/env';
import path from 'node:path';

(async () => {
  const credentials = {
    host: nodeEnv('POSTGRES_HOST'),
    port: nodeEnv('POSTGRES_PORT'),
    user: nodeEnv('POSTGRES_USER'),
    password: nodeEnv('POSTGRES_PASSWORD_SECRET'),
    database: nodeEnv('POSTGRES_DB'),
  };

  const migrationClient = new Client({
    ...credentials,
    application_name: '@velo/db:MigrationRunner',
  });

  await new MigrationRunner(migrationClient, {
    migrationsDir: path.resolve(process.cwd(), 'migrations'),
  }).run();

  const populateClient = new Client({
    ...credentials,
    application_name: '@velo/db:PopulateRunner',
  });

  await new PopulateRunner(populateClient, {
    dataDir: path.resolve(process.cwd(), 'seed'),
  }).run();
})().catch((err) => {
  console.error('❌ failed:', err);
  process.exit(1);
});
