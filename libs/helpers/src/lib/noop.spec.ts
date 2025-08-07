import { noop } from './noop.js';

describe(noop.name, () => {
  it('should return undefined', () => {
    expect(noop()).toBeUndefined();
  });
});
