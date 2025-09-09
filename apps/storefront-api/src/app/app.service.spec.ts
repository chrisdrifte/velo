import { describe, expect, it, vi, beforeEach } from 'vitest';

import { AppService } from './app.service';

// Mock package.json
vi.mock('../../package.json', () => ({
  default: {
    version: '1.0.0',
  },
}));

describe(AppService.name, () => {
  let service: AppService;

  beforeEach(() => {
    service = new AppService();
  });

  describe('getData', () => {
    it('should return app metadata with name and version', () => {
      const result = service.getData();

      expect(result).toEqual({
        app: 'storefront-api',
        version: '1.0.0',
      });
    });
  });
});