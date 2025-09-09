import { vi } from 'vitest';

/**
 * Creates a mock TypeORM repository with common methods
 */
export function createMockRepository() {
  return {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    delete: vi.fn(),
    exist: vi.fn(),
    insert: vi.fn(),
    findOneOrFail: vi.fn(),
    createQueryBuilder: vi.fn(),
    manager: {
      transaction: vi.fn(),
    },
  };
}

/**
 * Creates a mock PostgreSQL database error
 */
export function createPgError(code: string, constraint?: string): Error {
  const error = new Error('Database constraint violation');
  (error as any).code = code;
  if (constraint) {
    (error as any).constraint = constraint;
  }
  return error;
}

/**
 * PostgreSQL error codes
 */
export const PG_ERRORS = {
  UNIQUE_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
  NOT_NULL_VIOLATION: '23502',
} as const;
