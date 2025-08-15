import * as path from 'path';

import { MigrationConfig, MigrationRunner } from './MigrationRunner.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Logger } from '../types/Logger.js';

vi.mock('pg');

describe('MigrationRunner', () => {
  let mockClient: any;
  let mockFs: any;
  let mockLogger: Logger;
  let config: MigrationConfig;

  beforeEach(() => {
    mockClient = {
      connect: vi.fn().mockResolvedValue(undefined),
      end: vi.fn().mockResolvedValue(undefined),
      query: vi.fn(),
    };

    mockFs = {
      existsSync: vi.fn(),
      readdirSync: vi.fn(),
      readFileSync: vi.fn(),
    };

    mockLogger = {
      info: vi.fn(),
      error: vi.fn(),
    };

    config = {
      migrationsDir: path.resolve(process.cwd(), 'migrations'),
    };
  });

  it('applies pending migrations successfully', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue(['001_init.sql', '002_add_table.sql']);
    mockFs.readFileSync
      .mockReturnValueOnce('CREATE TABLE test1;')
      .mockReturnValueOnce('CREATE TABLE test2;');

    mockClient.query
      .mockResolvedValueOnce({}) // CREATE TABLE migrate
      .mockResolvedValueOnce({ rowCount: 0 }) // check 001
      .mockResolvedValueOnce({ rowCount: 0 }) // check 002
      .mockResolvedValue({}); // rest succeed

    const runner = new MigrationRunner(mockClient, config, mockFs, mockLogger);
    await runner.run();

    expect(mockClient.connect).toHaveBeenCalled();
    expect(mockFs.readFileSync).toHaveBeenCalledTimes(2);
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining('BEGIN')
    );
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining('COMMIT')
    );
    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('🎉 Migrations applied successfully.')
    );
  });

  it('skips already applied migrations', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue(['001_init.sql']);
    mockClient.query
      .mockResolvedValueOnce({}) // CREATE TABLE migrate
      .mockResolvedValueOnce({ rowCount: 1 }); // already applied

    const runner = new MigrationRunner(mockClient, config, mockFs, mockLogger);
    await runner.run();

    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('✅ Skipping already applied migration')
    );
    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('✅ No new migrations to apply.')
    );
  });

  it('throws if migrations directory does not exist', async () => {
    mockFs.existsSync.mockReturnValue(false);
    mockClient.query.mockResolvedValueOnce({}); // CREATE TABLE migrate

    const runner = new MigrationRunner(mockClient, config, mockFs, mockLogger);
    await expect(runner.run()).rejects.toThrow(
      /Migrations directory not found/
    );
  });

  it('throws if no .sql files are found', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue([]);
    mockClient.query.mockResolvedValueOnce({}); // CREATE TABLE migrate

    const runner = new MigrationRunner(mockClient, config, mockFs, mockLogger);
    await expect(runner.run()).rejects.toThrow(
      /No \.sql migration files found/
    );
  });

  it('rolls back if a migration fails', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue(['001_fail.sql']);
    mockFs.readFileSync.mockReturnValue('BROKEN SQL');

    mockClient.query
      .mockResolvedValueOnce({}) // CREATE TABLE migrate
      .mockResolvedValueOnce({ rowCount: 0 }) // migration check
      .mockResolvedValueOnce({}) // BEGIN
      .mockRejectedValueOnce(new Error('SQL error')); // fail on first migration

    const runner = new MigrationRunner(mockClient, config, mockFs, mockLogger);
    await expect(runner.run()).rejects.toThrow('SQL error');

    expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('❌ Migration failed'),
      expect.any(Error)
    );
  });
});
