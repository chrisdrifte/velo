import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { DamPicker } from './DamPicker';

// Mock the API handlers
vi.mock('../api/handlers/listAssets/useListAssetsQuery', () => ({
  useListAssetsQuery: vi.fn(() => ({
    data: {
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    },
    isLoading: false,
    error: null,
  })),
}));

vi.mock('../api/handlers/uploadAsset/useUploadAssetMutation', () => ({
  useUploadAssetMutation: vi.fn(() => ({
    mutate: vi.fn(),
    isLoading: false,
  })),
}));

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

const renderWithQueryClient = (component: React.ReactElement) => {
  const queryClient = createQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>{component}</QueryClientProvider>,
  );
};

describe('DamPicker', () => {
  let mockOnSelect: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnSelect = vi.fn();
  });

  it('should render successfully', () => {
    renderWithQueryClient(<DamPicker onSubmit={mockOnSelect} />);
    expect(screen.getByText('Select Asset')).toBeDefined();
  });

  it('should show upload button', () => {
    renderWithQueryClient(<DamPicker onSubmit={mockOnSelect} />);
    expect(screen.getByText('Upload New Asset')).toBeDefined();
  });

  it('should show search input', () => {
    renderWithQueryClient(<DamPicker onSubmit={mockOnSelect} />);
    expect(screen.getByPlaceholderText('Search assets...')).toBeDefined();
  });
});
