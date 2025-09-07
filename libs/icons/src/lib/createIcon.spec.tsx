import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createIcon } from './createIcon.js';

describe('createIcon', () => {
  const TestIcon = createIcon(
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />,
    { viewBox: '0 0 24 24', filled: false }
  );

  const FilledTestIcon = createIcon(
    <circle cx="12" cy="12" r="10" />,
    { viewBox: '0 0 24 24', filled: true }
  );

  it('should render SVG with correct basic attributes', () => {
    render(<TestIcon data-testid="test-icon" />);
    const icon = screen.getByTestId('test-icon') as unknown as unknown as SVGSVGElement;
    
    expect(icon.tagName).toBe('svg');
    expect(icon.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(icon.getAttribute('width')).toBe('1em');
    expect(icon.getAttribute('height')).toBe('1em');
  });

  it('should apply size prop to width and height', () => {
    render(<TestIcon size={24} data-testid="sized-icon" />);
    const icon = screen.getByTestId('sized-icon') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('width')).toBe('24');
    expect(icon.getAttribute('height')).toBe('24');
  });

  it('should allow custom width and height to override size', () => {
    render(<TestIcon size={24} width={32} height={16} data-testid="custom-size" />);
    const icon = screen.getByTestId('custom-size') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('width')).toBe('32');
    expect(icon.getAttribute('height')).toBe('16');
  });

  it('should be accessible when title is provided', () => {
    render(<TestIcon title="Home" data-testid="titled-icon" />);
    const icon = screen.getByTestId('titled-icon') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-labelledby')).toBeTruthy();
    
    const title = icon.querySelector('title');
    expect(title).toBeTruthy();
    expect(title?.textContent).toBe('Home');
    expect(title?.getAttribute('id')).toBeTruthy();
  });

  it('should be accessible with aria-label', () => {
    render(<TestIcon aria-label="Home icon" data-testid="aria-labeled" />);
    const icon = screen.getByTestId('aria-labeled') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Home icon');
  });

  it('should be accessible with aria-labelledby', () => {
    render(<TestIcon aria-labelledby="external-label" data-testid="external-labeled" />);
    const icon = screen.getByTestId('external-labeled') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-labelledby')).toBe('external-label');
  });

  it('should be aria-hidden when no accessibility props', () => {
    render(<TestIcon data-testid="hidden-icon" />);
    const icon = screen.getByTestId('hidden-icon') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('role')).toBeNull();
  });

  it('should handle filled icons correctly', () => {
    render(<FilledTestIcon color="red" data-testid="filled-icon" />);
    const icon = screen.getByTestId('filled-icon') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('fill')).toBe('red');
    expect(icon.getAttribute('stroke')).toBe('none');
    expect(icon.getAttribute('stroke-width')).toBeNull();
  });

  it('should handle outlined icons correctly', () => {
    render(<TestIcon color="blue" data-testid="outlined-icon" />);
    const icon = screen.getByTestId('outlined-icon') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('fill')).toBe('none');
    expect(icon.getAttribute('stroke')).toBe('blue');
    expect(icon.getAttribute('stroke-width')).toBe('2');
  });

  it('should use currentColor as default color', () => {
    render(<TestIcon data-testid="default-color" />);
    const icon = screen.getByTestId('default-color') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('stroke')).toBe('currentColor');
  });

  it('should handle custom titleId', () => {
    render(<TestIcon title="Custom" titleId="custom-title" data-testid="custom-title-id" />);
    const icon = screen.getByTestId('custom-title-id') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('aria-labelledby')).toBe('custom-title');
    
    const title = icon.querySelector('title');
    expect(title?.getAttribute('id')).toBe('custom-title');
  });

  it('should apply custom className and other props', () => {
    render(<TestIcon className="custom-class" data-custom="value" data-testid="custom-props" />);
    const icon = screen.getByTestId('custom-props') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('class')).toContain('custom-class');
    expect(icon.getAttribute('data-custom')).toBe('value');
  });

  it('should forward ref correctly', () => {
    let iconRef: SVGSVGElement | null = null;
    
    const RefComponent = () => (
      <TestIcon ref={(el) => { iconRef = el; }} data-testid="ref-test" />
    );
    
    render(<RefComponent />);
    
    expect(iconRef).toBeInstanceOf(Element);
    expect((iconRef as SVGSVGElement | null)?.tagName).toBe('svg');
  });

  it('should render custom viewBox', () => {
    const CustomViewBoxIcon = createIcon(
      <rect x="0" y="0" width="16" height="16" />,
      { viewBox: '0 0 16 16' }
    );
    
    render(<CustomViewBoxIcon data-testid="custom-viewbox" />);
    const icon = screen.getByTestId('custom-viewbox') as unknown as SVGSVGElement;
    
    expect(icon.getAttribute('viewBox')).toBe('0 0 16 16');
  });

  it('should render children paths correctly', () => {
    render(<TestIcon data-testid="paths-test" />);
    const icon = screen.getByTestId('paths-test') as unknown as SVGSVGElement;
    
    const path = icon.querySelector('path');
    expect(path).toBeTruthy();
    expect(path?.getAttribute('d')).toBe('M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z');
  });
});