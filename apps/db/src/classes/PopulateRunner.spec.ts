import * as path from 'path';

import { PopulateConfig, PopulateRunner } from './PopulateRunner.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Logger } from '../types/Logger.js';

describe('PopulateRunner', () => {
  let mockClient: any;
  let mockFs: any;
  let mockLogger: Logger;
  let config: PopulateConfig;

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
      dataDir: path.resolve(process.cwd(), 'sampledata'),
    };
  });

  it('applies SQL files successfully', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue(['001_init.sql', '002_more.sql']);
    mockFs.readFileSync
      .mockReturnValueOnce('CREATE TABLE a;')
      .mockReturnValueOnce('CREATE TABLE b;');

    mockClient.query
      .mockResolvedValueOnce({}) // SET search_path
      .mockResolvedValueOnce({
        rows: [{ db: 'testdb', user: 'user', schema: 'public' }],
      }) // log DB info
      .mockResolvedValue({}); // rest succeed

    const runner = new PopulateRunner(mockClient, config, mockFs, mockLogger);
    await runner.run();

    expect(mockClient.connect).toHaveBeenCalled();
    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('🚀 Populating test data')
    );
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining('BEGIN')
    );
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining('COMMIT')
    );
    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('🎉 Test data populated successfully.')
    );
  });

  it('logs and ends early when no .sql files are found', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue([]);
    mockClient.query
      .mockResolvedValueOnce({}) // SET search_path
      .mockResolvedValueOnce({
        rows: [{ db: 'testdb', user: 'user', schema: 'public' }],
      });

    const runner = new PopulateRunner(mockClient, config, mockFs, mockLogger);
    await runner.run();

    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('nothing to populate')
    );
    expect(mockClient.end).toHaveBeenCalled();
  });

  it('throws if sampledata directory does not exist', async () => {
    mockFs.existsSync.mockReturnValue(false);
    mockClient.query
      .mockResolvedValueOnce({}) // SET search_path
      .mockResolvedValueOnce({
        rows: [{ db: 'testdb', user: 'user', schema: 'public' }],
      });

    const runner = new PopulateRunner(mockClient, config, mockFs, mockLogger);
    await expect(runner.run()).rejects.toThrow(
      /sampledata directory not found/
    );
  });

  it('skips empty SQL files', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue(['empty.sql']);
    mockFs.readFileSync.mockReturnValue('  ');

    mockClient.query
      .mockResolvedValueOnce({}) // SET search_path
      .mockResolvedValueOnce({
        rows: [{ db: 'testdb', user: 'user', schema: 'public' }],
      })
      .mockResolvedValue({}); // rest succeed

    const runner = new PopulateRunner(mockClient, config, mockFs, mockLogger);
    await runner.run();

    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.stringContaining('⚠️  Skipping empty file: empty.sql')
    );
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining('COMMIT')
    );
  });

  it('rolls back if a SQL file fails', async () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readdirSync.mockReturnValue(['bad.sql']);
    mockFs.readFileSync.mockReturnValue('BAD SQL');

    mockClient.query
      .mockResolvedValueOnce({}) // SET search_path
      .mockResolvedValueOnce({
        rows: [{ db: 'testdb', user: 'user', schema: 'public' }],
      })
      .mockResolvedValueOnce({}) // BEGIN
      .mockRejectedValueOnce(new Error('SQL error')); // fails on file

    const runner = new PopulateRunner(mockClient, config, mockFs, mockLogger);
    await expect(runner.run()).rejects.toThrow('SQL error');

    expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('❌ Population failed'),
      expect.any(Error)
    );
  });
});
