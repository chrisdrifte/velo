import { describe, it, expect, test } from 'vitest';
import { sanitizeComponentName } from './sanitizeComponentName.js';

describe('sanitizeComponentName', () => {
  it('should convert PascalCase names to components with Icon suffix', () => {
    expect(sanitizeComponentName('CircleFill.svg')).toBe('CircleFillIcon');
    expect(sanitizeComponentName('AlertTriangle.svg')).toBe('AlertTriangleIcon');
    expect(sanitizeComponentName('Alert.svg')).toBe('AlertIcon');
    expect(sanitizeComponentName('X.svg')).toBe('XIcon');
  });

  it('should handle special suffixes', () => {
    expect(sanitizeComponentName('Heart.keepcolor.svg')).toBe('HeartIcon');
    expect(sanitizeComponentName('Star.raw.svg')).toBe('StarIcon');
    expect(sanitizeComponentName('GradientCircle.keepcolor.svg')).toBe('GradientCircleIcon');
  });

  it('should throw for non-PascalCase names', () => {
    expect(() => sanitizeComponentName('arrow-right.svg')).toThrow('SVG file \'arrow-right.svg\' must be in PascalCase format');
    expect(() => sanitizeComponentName('check-circle.svg')).toThrow('SVG file \'check-circle.svg\' must be in PascalCase format');
    expect(() => sanitizeComponentName('user_profile.svg')).toThrow('SVG file \'user_profile.svg\' must be in PascalCase format');
    expect(() => sanitizeComponentName('menu_bar.svg')).toThrow('SVG file \'menu_bar.svg\' must be in PascalCase format');
  });

  it('should throw for names starting with lowercase', () => {
    expect(() => sanitizeComponentName('alert.svg')).toThrow('SVG file \'alert.svg\' must be in PascalCase format');
    expect(() => sanitizeComponentName('home.svg')).toThrow('SVG file \'home.svg\' must be in PascalCase format');
  });

  it('should throw for names starting with numbers', () => {
    expect(() => sanitizeComponentName('1Circle.svg')).toThrow('SVG file \'1Circle.svg\' must be in PascalCase format');
    expect(() => sanitizeComponentName('24Hours.svg')).toThrow('SVG file \'24Hours.svg\' must be in PascalCase format');
  });

  it('should throw for invalid characters', () => {
    expect(() => sanitizeComponentName('invalid-@#$.svg')).toThrow('SVG file \'invalid-@#$.svg\' must be in PascalCase format');
  });

  test('real-world examples', () => {
    expect(sanitizeComponentName('Alert.svg')).toBe('AlertIcon');
    expect(sanitizeComponentName('Check.svg')).toBe('CheckIcon');
    expect(sanitizeComponentName('CircleFill.svg')).toBe('CircleFillIcon');
    expect(sanitizeComponentName('GradientCircle.keepcolor.svg')).toBe('GradientCircleIcon');
  });
});