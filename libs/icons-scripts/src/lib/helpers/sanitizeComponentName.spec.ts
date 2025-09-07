import { describe, it, expect, test } from 'vitest';
import { sanitizeComponentName } from '../src/lib/helpers/sanitizeComponentName';

describe('sanitizeComponentName', () => {
  it('should preserve PascalCase names', () => {
    expect(sanitizeComponentName('CircleFill.svg')).toBe('CircleFill');
    expect(sanitizeComponentName('AlertTriangle.svg')).toBe('AlertTriangle');
  });

  it('should convert kebab-case to PascalCase', () => {
    expect(sanitizeComponentName('arrow-right.svg')).toBe('ArrowRight');
    expect(sanitizeComponentName('check-circle.svg')).toBe('CheckCircle');
  });

  it('should convert snake_case to PascalCase', () => {
    expect(sanitizeComponentName('user_profile.svg')).toBe('UserProfile');
    expect(sanitizeComponentName('menu_bar.svg')).toBe('MenuBar');
  });

  it('should handle special suffixes', () => {
    expect(sanitizeComponentName('Heart.keepcolor.svg')).toBe('Heart');
    expect(sanitizeComponentName('Star.raw.svg')).toBe('Star');
  });

  it('should handle leading numbers', () => {
    expect(sanitizeComponentName('1Circle.svg')).toBe('Icon1Circle');
    expect(sanitizeComponentName('24Hours.svg')).toBe('Icon24Hours');
  });

  it('should handle reserved words', () => {
    expect(sanitizeComponentName('class.svg')).toBe('ClassIcon');
    expect(sanitizeComponentName('function.svg')).toBe('FunctionIcon');
  });

  it('should throw for invalid names', () => {
    expect(() => sanitizeComponentName('invalid-@#$.svg')).toThrow();
  });

  test('real-world examples', () => {
    expect(sanitizeComponentName('Alert.svg')).toBe('Alert');
    expect(sanitizeComponentName('X.svg')).toBe('X');
    expect(sanitizeComponentName('home-icon.svg')).toBe('HomeIcon');
    expect(sanitizeComponentName('user_settings.svg')).toBe('UserSettings');
    expect(sanitizeComponentName('GradientCircle.keepcolor.svg')).toBe('GradientCircle');
  });
});