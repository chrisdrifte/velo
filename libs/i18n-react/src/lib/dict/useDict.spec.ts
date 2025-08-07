import { renderHook, waitFor } from '@testing-library/react';
import { useDict } from './useDict';
import { vi } from 'vitest';

vi.mock('../I18nContext/useI18nContext', () => ({
  useI18nContext: () => ({ language: 'en' }),
}));

describe(useDict.name, () => {
  const originalGlobalDicts = globalThis.__DICTS__;
  const mockConsoleError = vi.fn();

  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.__DICTS__ = undefined;
    vi.spyOn(console, 'error').mockImplementation(mockConsoleError);
  });

  afterEach(() => {
    globalThis.__DICTS__ = originalGlobalDicts;
    vi.clearAllMocks();
  });

  it('returns injected dictionary from global', () => {
    const componentDict = {
      key: 'value',
    };

    globalThis.__DICTS__ = {
      ComponentId: componentDict,
    };

    const { result } = renderHook(() =>
      useDict<typeof componentDict>({ key: 'ComponentId' })
    );

    expect(result.current('key')).toBe('value');
  });

  it('does not call loader if dictionary is injected', async () => {
    const componentDict = {
      key: 'value',
    };

    // Inject the dictionary globally
    globalThis.__DICTS__ = {
      ComponentId: componentDict,
    };

    const loader = vi.fn().mockResolvedValue({
      default: { key: 'should-not-be-used' },
    });

    const { result } = renderHook(() =>
      useDict<typeof componentDict>({ key: 'ComponentId', loader })
    );

    await waitFor(() => {
      expect(result.current('key')).toBe('value');
    });

    expect(loader).not.toHaveBeenCalled();
  });

  it('loads dictionary via fallback if not injected', async () => {
    const componentDict = {
      key: 'value',
    };

    const loader = vi.fn().mockResolvedValue({ default: componentDict });

    const { result } = renderHook(() =>
      useDict<typeof componentDict>({ key: 'ComponentId', loader })
    );

    await waitFor(() => {
      expect(result.current('key')).toBe('value');
    });

    expect(loader).toHaveBeenCalledWith('en');
  });

  it('loads commonjs-style fallback dicts', async () => {
    const componentDict = {
      key: 'value',
    };

    const loader = vi.fn().mockResolvedValue(componentDict); // not under 'default'

    const { result } = renderHook(() =>
      useDict<typeof componentDict>({ key: 'ComponentId', loader })
    );

    await waitFor(() => {
      expect(result.current('key')).toBe('value');
    });
  });

  it('returns empty string if nothing injected and no loader provided', async () => {
    const { result } = renderHook(() =>
      useDict<Record<string, string>>({ key: 'ComponentId' })
    );

    await waitFor(() => {
      expect(result.current('key')).toBe('');
    });
  });

  it('returns empty string if loader fails', async () => {
    const loader = vi.fn().mockRejectedValue(new Error('Load failed'));

    const { result } = renderHook(() =>
      useDict<Record<string, string>>({ key: 'ComponentId', loader })
    );

    await waitFor(() => {
      expect(result.current('key')).toBe('');
    });
  });

  it('returns empty string if key is missing', () => {
    const componentDict = {
      key: 'value',
    };

    globalThis.__DICTS__ = {
      ComponentId: componentDict,
    };

    const { result } = renderHook(() =>
      useDict<typeof componentDict>({ key: 'ComponentId' })
    );

    expect(result.current('missingKey' as any)).toBe('');
  });
});
