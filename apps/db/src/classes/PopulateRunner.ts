import * as fs from 'fs';
import * as path from 'path';

import { Client } from 'pg';

export interface Logger {
  info: (...args: any[]) => void;
  error: (...args: any[]) => void;
}

export interface PopulateConfig {
  dataDir: string;
}

export class PopulateRunner {
  private client: Client;
  private fs: typeof fs;
  private logger: Logger;
  private config: PopulateConfig;

  constructor(
    client: Client,
    config: PopulateConfig,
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
    await this.setSearchPath();
    await this.logDbInfo();

    const files = this.getSqlFiles();
    if (files.length === 0) {
      this.logger.info('✅ No .sql files found — nothing to populate.');
      await this.client.end();
      return;
    }

    await this.applyFiles(files);
    await this.client.end();
  }

  private async setSearchPath() {
    await this.client.query(`SET search_path TO public`);
  }

  private async logDbInfo() {
    const dbInfo = await this.client.query<{
      db: string;
      user: string;
      schema: string;
    }>(
      `SELECT current_database() AS db, current_user AS user, current_schema() AS schema`
    );
    const row = dbInfo.rows[0];
    this.logger.info(
      `ℹ️  Connected to db=${row.db}, user=${row.user}, schema=${row.schema}`
    );
  }

  private getSqlFiles(): string[] {
    if (!this.fs.existsSync(this.config.dataDir)) {
      throw new Error(`sampledata directory not found: ${this.config.dataDir}`);
    }

    return this.fs
      .readdirSync(this.config.dataDir)
      .filter((f) => f.toLowerCase().endsWith('.sql'))
      .sort();
  }

  private async applyFiles(files: string[]) {
    this.logger.info(
      `🚀 Populating test data from ${files.length} file(s) in a single transaction...`
    );

    try {
      await this.client.query('BEGIN');
      for (const filename of files) {
        const filePath = path.join(this.config.dataDir, filename);
        let sql = this.fs.readFileSync(filePath, 'utf8');
        if (!sql || !sql.trim()) {
          this.logger.info(`⚠️  Skipping empty file: ${filename}`);
          continue;
        }
        if (sql.charCodeAt(0) === 0xfeff) {
          sql = sql.slice(1); // Remove BOM
        }

        this.logger.info(`⏳ Running: ${filename}`);
        const started = Date.now();
        await this.client.query(sql);
        this.logger.info(`✅ Done:   ${filename} (${Date.now() - started}ms)`);
      }
      await this.client.query('COMMIT');
      this.logger.info('🎉 Test data populated successfully.');
    } catch (err) {
      await this.client.query('ROLLBACK');
      this.logger.error('❌ Population failed. Rolled back all changes.', err);
      throw err;
    }
  }
}
