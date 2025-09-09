import { describe, expect, it } from 'vitest';

import { AppService } from './app.service';

describe(AppService.name, () => {
  it('should return app name and version', () => {
    const service = new AppService();
    const result = service.getData();

    expect(result).toEqual({
      app: 'storefront-api',
      version: expect.any(String),
    });
    expect(result.version).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
