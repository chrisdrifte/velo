import { describe, expect, it } from 'vitest';

import { AppService } from './app.service';

describe(AppService.name, () => {
  it('should return health status', () => {
    const service = new AppService();
    const result = service.getHealth();

    expect(result).toEqual({
      status: 'ok',
      version: '0.7.0',
      timestamp: expect.any(String),
    });
    expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });
});