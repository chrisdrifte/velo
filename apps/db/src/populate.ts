import * as fs from 'fs';
import * as path from 'path';

import { Client } from 'pg';

export async function populate() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    application_name: 'populate-test',
  });

  await client.connect();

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

  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.resolve(__dirname, 'sampledata');

  if (!fs.existsSync(dataDir)) {
    throw new Error(`sampledata directory not found: ${dataDir}`);
  }

  const files = fs
    .readdirSync(dataDir)
    .filter((f) => f.toLowerCase().endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.info(
      '✅ No .sql files found in ./sampledata — nothing to populate.'
    );
    await client.end();
    return;
  }

  console.info(
    `🚀 Populating test data from ${files.length} file(s) in a single transaction...`
  );

  try {
    await client.query('BEGIN');
    for (const filename of files) {
      const filePath = path.join(dataDir, filename);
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
