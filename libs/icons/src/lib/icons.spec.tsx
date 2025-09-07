import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Alert } from '../src/lib/__generated__/icons/Alert';
import { CircleFill } from '../src/lib/__generated__/icons/CircleFill';
import { iconNames, type IconName } from '../src/lib/__generated__/names';

describe('@velo/icons', () => {
  it('should render Alert icon with accessibility', () => {
    render(<Alert title="Alert Message" className="test-class" />);
    const alertIcon = screen.getByRole('img');
    expect(alertIcon).toBeInTheDocument();
    expect(alertIcon).toHaveAttribute('aria-labelledby');
  });

  it('should render CircleFill icon as filled', () => {
    render(<CircleFill data-testid="circle-fill" />);
    const icon = screen.getByTestId('circle-fill');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('fill');
  });

  it('should have proper TypeScript types', () => {
    const iconName: IconName = 'Alert';
    expect(iconNames).toContain(iconName);
    expect(iconNames).toHaveLength(3);
  });

  it('should apply size and color props correctly', () => {
    render(<Alert size={24} color="red" data-testid="sized-icon" />);
    const icon = screen.getByTestId('sized-icon');
    expect(icon).toHaveAttribute('width', '24');
    expect(icon).toHaveAttribute('height', '24');
  });

  it('should be accessible when no title provided', () => {
    render(<Alert data-testid="no-title" />);
    const icon = screen.getByTestId('no-title');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });
});