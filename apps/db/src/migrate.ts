// scripts/migrate.ts
import * as fs from 'fs';
import * as path from 'path';

import { Client } from 'pg';

export async function migrate() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    application_name: 'migrate',
  });

  await client.connect();

  await client.query(`
    CREATE TABLE IF NOT EXISTS migrate (
      id SERIAL PRIMARY KEY,
      versionId INTEGER NOT NULL,
      filename TEXT NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  const migrationsDir = path.resolve(
    process.cwd(),
    process.env.MIGRATIONS_DIR || 'migrations'
  );

  if (!fs.existsSync(migrationsDir)) {
    throw new Error(`Migrations directory not found: ${migrationsDir}`);
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.toLowerCase().endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    throw new Error(`No .sql migration files found in ${migrationsDir}`);
  }

  let version = 1;
  const pending: Array<{ versionId: number; filename: string; sql: string }> =
    [];

  for (const file of files) {
    const { rowCount } = await client.query(
      `SELECT 1 FROM migrate WHERE filename = $1 LIMIT 1`,
      [file]
    );
    if (rowCount) {
      console.info(`✅ Skipping already applied migration: ${file}`);
      version++;
      continue;
    }
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    pending.push({ versionId: version, filename: file, sql });
    version++;
  }

  if (pending.length === 0) {
    console.info('✅ No new migrations to apply.');
    await client.end();
    return;
  }

  console.info(
    `🚀 Applying ${pending.length} migration(s) in a single transaction...`
  );
  try {
    await client.query('BEGIN');
    for (const m of pending) {
      console.info(`⏳ Applying: ${m.filename}`);
      await client.query(m.sql);
      await client.query(
        `INSERT INTO migrate (versionId, filename) VALUES ($1,$2)`,
        [m.versionId, m.filename]
      );
      console.info(`✅ Applied:  ${m.filename}`);
    }
    await client.query('COMMIT');
    console.info('🎉 Migrations applied successfully.');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed. Rolled back.', e);
    throw e;
  } finally {
    await client.end();
  }
}
