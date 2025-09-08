import { describe, it, expect, vi, beforeEach } from 'vitest';
import { toDtoArray } from './toDtoArray.js';
import * as toDtoModule from './toDto.js';

// Mock the toDto dependency
vi.spyOn(toDtoModule, 'toDto');

// Test DTO class for testing
class TestDto {
  id?: number;
  name?: string;
  active?: boolean;
}

describe('toDtoArray', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls toDto with correct parameters', () => {
    const mockResult = [new TestDto(), new TestDto()];
    (toDtoModule.toDto as any).mockReturnValue(mockResult);
    
    const values = [
      { id: 1, name: 'first' },
      { id: 2, name: 'second' }
    ];
    
    const result = toDtoArray(TestDto, values);
    
    expect(toDtoModule.toDto).toHaveBeenCalledWith(TestDto, values);
    expect(result).toBe(mockResult);
  });

  it('handles empty array', () => {
    const mockResult: TestDto[] = [];
    (toDtoModule.toDto as any).mockReturnValue(mockResult);
    
    const result = toDtoArray(TestDto, []);
    
    expect(toDtoModule.toDto).toHaveBeenCalledWith(TestDto, []);
    expect(result).toBe(mockResult);
  });

  it('works with readonly array input', () => {
    const mockResult = [new TestDto()];
    (toDtoModule.toDto as any).mockReturnValue(mockResult);
    
    const values: readonly { id: number }[] = [{ id: 1 }] as const;
    const result = toDtoArray(TestDto, values);
    
    expect(toDtoModule.toDto).toHaveBeenCalledWith(TestDto, values);
    expect(result).toBe(mockResult);
  });

  it('preserves return type as array', () => {
    const mockResult = [new TestDto()];
    (toDtoModule.toDto as any).mockReturnValue(mockResult);
    
    const values = [{ id: 1 }];
    const result = toDtoArray(TestDto, values);
    
    // TypeScript should infer this as TestDto[]
    expect(Array.isArray(result)).toBe(true);
    expect(result).toBe(mockResult);
  });

  it('handles generic type constraints properly', () => {
    const mockResult = [new TestDto()];
    (toDtoModule.toDto as any).mockReturnValue(mockResult);
    
    // This ensures the V extends object constraint works
    const values: { id: number; extra: string }[] = [
      { id: 1, extra: 'data' }
    ];
    
    const result = toDtoArray(TestDto, values);
    
    expect(toDtoModule.toDto).toHaveBeenCalledWith(TestDto, values);
    expect(result).toBe(mockResult);
  });
});