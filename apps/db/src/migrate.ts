import * as fs from 'fs';
import * as path from 'path';

import { Client } from 'pg';

async function migrate() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();

  // Ensure migrate table exists (outside the transactional migration block)
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrate (
      id SERIAL PRIMARY KEY,
      versionId INTEGER NOT NULL,
      filename TEXT NOT NULL UNIQUE,
      applied_at TIMESTAMP DEFAULT NOW()
    );
  `);

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const pendingMigrations: {
    versionId: number;
    filename: string;
    sql: string;
  }[] = [];

  let version = 1;

  for (const file of files) {
    const alreadyApplied = await client.query(
      `SELECT 1 FROM migrate WHERE filename = $1 LIMIT 1`,
      [file]
    );

    if (alreadyApplied.rowCount) {
      console.info(`✅ Skipping already applied migration: ${file}`);
      version++;
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf8');
    pendingMigrations.push({ versionId: version, filename: file, sql });
    version++;
  }

  if (pendingMigrations.length === 0) {
    console.info('✅ No new migrations to apply.');
    await client.end();
    return;
  }

  console.info('🚀 Applying all pending migrations in a single transaction...');
  try {
    await client.query('BEGIN');

    for (const migration of pendingMigrations) {
      console.info(`⏳ Applying: ${migration.filename}`);
      await client.query(migration.sql);
      await client.query(
        `INSERT INTO migrate (versionId, filename) VALUES ($1, $2)`,
        [migration.versionId, migration.filename]
      );
      console.info(`✅ Applied: ${migration.filename}`);
    }

    await client.query('COMMIT');
    console.info('🎉 All migrations applied successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed. All changes rolled back.', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

migrate();
