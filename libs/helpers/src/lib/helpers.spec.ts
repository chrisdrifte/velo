import { isRecord } from './isRecord.js';

describe(isRecord.name, () => {
  it.each([
    {},
    {
      key: 'value',
    },
  ])('should return true', (input) => {
    expect(isRecord(input)).toBe(true);
  });

  it.each([null, [], 10, true, 'string'])('should return false', (input) => {
    expect(isRecord(input)).toBe(false);
  });
});
