import { env } from './env.js';

describe('env', () => {
  it('should work', () => {
    expect(env()).toEqual('env');
  });
});
