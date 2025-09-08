import { describe, it, expect, vi, beforeEach } from 'vitest';
import { toDto } from './toDto.js';

// Mock class-transformer
vi.mock('class-transformer', () => ({
  plainToInstance: vi.fn()
}));

import { plainToInstance } from 'class-transformer';

// Test DTO class for testing
class TestDto {
  id?: number;
  name?: string;
  active?: boolean;
}

describe('toDto', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls plainToInstance with correct parameters for single object', () => {
    const mockResult = new TestDto();
    (plainToInstance as any).mockReturnValue(mockResult);
    
    const plain = { id: 1, name: 'test' };
    const result = toDto(TestDto, plain);
    
    expect(plainToInstance).toHaveBeenCalledWith(
      TestDto,
      plain,
      { enableImplicitConversion: true }
    );
    expect(result).toBe(mockResult);
  });

  it('calls plainToInstance with correct parameters for array', () => {
    const mockResult = [new TestDto(), new TestDto()];
    (plainToInstance as any).mockReturnValue(mockResult);
    
    const plain = [{ id: 1 }, { id: 2 }];
    const result = toDto(TestDto, plain);
    
    expect(plainToInstance).toHaveBeenCalledWith(
      TestDto,
      plain,
      { enableImplicitConversion: true }
    );
    expect(result).toBe(mockResult);
  });

  it('preserves return type for single object overload', () => {
    const mockResult = new TestDto();
    (plainToInstance as any).mockReturnValue(mockResult);
    
    const plain = { id: 1 };
    const result = toDto(TestDto, plain);
    
    // TypeScript should infer this as TestDto, not TestDto[]
    expect(result).toBe(mockResult);
  });

  it('preserves return type for array overload', () => {
    const mockResult = [new TestDto()];
    (plainToInstance as any).mockReturnValue(mockResult);
    
    const plain = [{ id: 1 }];
    const result = toDto(TestDto, plain);
    
    // TypeScript should infer this as TestDto[]
    expect(Array.isArray(result)).toBe(true);
    expect(result).toBe(mockResult);
  });

  it('handles readonly array input type', () => {
    const mockResult = [new TestDto()];
    (plainToInstance as any).mockReturnValue(mockResult);
    
    const plain: readonly object[] = [{ id: 1 }] as const;
    const result = toDto(TestDto, plain);
    
    expect(plainToInstance).toHaveBeenCalledWith(
      TestDto,
      plain,
      { enableImplicitConversion: true }
    );
    expect(result).toBe(mockResult);
  });
});