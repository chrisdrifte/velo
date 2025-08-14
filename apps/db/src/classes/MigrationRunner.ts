import * as fs from 'fs';
import * as path from 'path';

import { Client } from 'pg';
import { Logger } from '../types/Logger.js';

export interface Migration {
  versionId: number;
  filename: string;
  sql: string;
}

export interface MigrationConfig {
  migrationsDir: string;
}

export class MigrationRunner {
  private client: Client;
  private fs: typeof fs;
  private logger: Logger;
  private config: MigrationConfig;

  constructor(
    client: Client,
    config: MigrationConfig,
    fsModule: typeof fs = fs,
    logger: Logger = console
  ) {
    this.client = client;
    this.config = config;
    this.fs = fsModule;
    this.logger = logger;
  }

  public async run(): Promise<void> {
    await this.client.connect();

    await this.ensureMigrationsTable();

    const migrationFiles = this.getMigrationFiles();
    if (migrationFiles.length === 0) {
      throw new Error(
        `No .sql migration files found in ${this.config.migrationsDir}`
      );
    }

    const pendingMigrations = await this.getPendingMigrations(migrationFiles);

    if (pendingMigrations.length === 0) {
      this.logger.info('✅ No new migrations to apply.');
      await this.client.end();
      return;
    }

    await this.applyMigrations(pendingMigrations);

    await this.client.end();
  }

  private async ensureMigrationsTable(): Promise<void> {
    await this.client.query(`
      CREATE TABLE IF NOT EXISTS migrate (
        id SERIAL PRIMARY KEY,
        versionId INTEGER NOT NULL,
        filename TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
  }

  private getMigrationFiles(): string[] {
    if (!this.fs.existsSync(this.config.migrationsDir)) {
      throw new Error(
        `Migrations directory not found: ${this.config.migrationsDir}`
      );
    }

    return this.fs
      .readdirSync(this.config.migrationsDir)
      .filter((f) => f.toLowerCase().endsWith('.sql'))
      .sort();
  }

  private async getPendingMigrations(files: string[]): Promise<Migration[]> {
    const pending: Migration[] = [];
    let version = 1;

    for (const file of files) {
      const { rowCount } = await this.client.query(
        `SELECT 1 FROM migrate WHERE filename = $1 LIMIT 1`,
        [file]
      );

      if (rowCount) {
        this.logger.info(`✅ Skipping already applied migration: ${file}`);
        version++;
        continue;
      }

      const sql = this.fs.readFileSync(
        path.join(this.config.migrationsDir, file),
        'utf8'
      );
      pending.push({ versionId: version, filename: file, sql });
      version++;
    }

    return pending;
  }

  private async applyMigrations(migrations: Migration[]): Promise<void> {
    this.logger.info(
      `🚀 Applying ${migrations.length} migration(s) in a single transaction...`
    );

    try {
      await this.client.query('BEGIN');

      for (const m of migrations) {
        this.logger.info(`⏳ Applying: ${m.filename}`);
        await this.client.query(m.sql);
        await this.client.query(
          `INSERT INTO migrate (versionId, filename) VALUES ($1,$2)`,
          [m.versionId, m.filename]
        );
        this.logger.info(`✅ Applied: ${m.filename}`);
      }

      await this.client.query('COMMIT');
      this.logger.info('🎉 Migrations applied successfully.');
    } catch (error) {
      await this.client.query('ROLLBACK');
      this.logger.error('❌ Migration failed. Rolled back.', error);
      throw error;
    }
  }
}
