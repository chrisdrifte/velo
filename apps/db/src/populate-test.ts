// scripts/populate-test.ts
import * as fs from 'fs';
import * as path from 'path';

import { Client } from 'pg';

async function tableExists(client: Client, name: string): Promise<boolean> {
  const { rows } = await client.query<{ exists: boolean }>(
    `SELECT to_regclass($1) IS NOT NULL AS exists`,
    [name.includes('.') ? name : `public.${name}`]
  );
  return rows[0]?.exists === true;
}

async function waitForTables(
  client: Client,
  tables: string[],
  timeoutMs = 30_000, // shorter; if this trips, migrations didn’t run
  pollMs = 300
) {
  const deadline = Date.now() + timeoutMs;
  const missing = new Set(tables);

  while (Date.now() < deadline) {
    for (const t of [...missing]) {
      if (await tableExists(client, t)) missing.delete(t);
    }
    if (missing.size === 0) return;
    await new Promise((r) => setTimeout(r, pollMs));
  }
  throw new Error(
    `Schema not ready. Missing tables after ${timeoutMs}ms: ${[...missing].join(
      ', '
    )}`
  );
}

export async function populateTest() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    application_name: 'populate-test',
  });

  await client.connect();

  // Be explicit about schema for both table checks and inserts
  await client.query(`SET search_path TO public`);

  const dbInfo = await client.query<{
    db: string;
    user: string;
    schema: string;
  }>(
    `SELECT current_database() AS db, current_user AS user, current_schema() AS schema`
  );
  console.info(
    `ℹ️  Connected to db=${dbInfo.rows[0].db}, user=${dbInfo.rows[0].user}, schema=${dbInfo.rows[0].schema}`
  );

  // Wait until core tables exist (migrations must have run)
  await waitForTables(client, [
    'pim_shipping_zones',
    'pim_tax_groups',
    'pim_products',
    'pim_sellables',
  ]);

  const testDataDir = process.env.TESTDATA_DIR
    ? path.resolve(process.env.TESTDATA_DIR)
    : path.resolve(__dirname, 'testdata');

  if (!fs.existsSync(testDataDir)) {
    throw new Error(`testdata directory not found: ${testDataDir}`);
  }

  const files = fs
    .readdirSync(testDataDir)
    .filter((f) => f.toLowerCase().endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.info('✅ No .sql files found in ./testdata — nothing to populate.');
    await client.end();
    return;
  }

  console.info(
    `🚀 Populating test data from ${files.length} file(s) in a single transaction...`
  );

  try {
    await client.query('BEGIN');
    for (const filename of files) {
      const filePath = path.join(testDataDir, filename);
      let sql = fs.readFileSync(filePath, 'utf8');
      if (!sql || !sql.trim()) {
        console.info(`⚠️  Skipping empty file: ${filename}`);
        continue;
      }
      if (sql.charCodeAt(0) === 0xfeff) sql = sql.slice(1);

      console.info(`⏳ Running: ${filename}`);
      const started = Date.now();
      await client.query(sql);
      console.info(`✅ Done:   ${filename} (${Date.now() - started}ms)`);
    }
    await client.query('COMMIT');
    console.info('🎉 Test data populated successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Population failed. Rolled back all changes.');
    throw err;
  } finally {
    await client.end();
  }
}
