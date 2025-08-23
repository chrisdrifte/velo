import { envScripts } from './env-scripts.js';

describe('envScripts', () => {
  it('should work', () => {
    expect(envScripts()).toEqual('env-scripts');
  });
});
