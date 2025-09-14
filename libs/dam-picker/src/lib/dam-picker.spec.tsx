import { render } from '@testing-library/react';
import { vi } from 'vitest';

import VeloDamPicker from './dam-picker';

describe('VeloDamPicker', () => {
  it('should render successfully', () => {
    const mockOnSelect = vi.fn();
    const { baseElement } = render(<VeloDamPicker onSelect={mockOnSelect} />);
    expect(baseElement).toBeTruthy();
  });
});
