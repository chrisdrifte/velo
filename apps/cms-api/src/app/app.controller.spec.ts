import { describe, expect, it, vi } from 'vitest';

import { AppController } from './app.controller';
import { AppService } from './app.service';

describe(AppController.name, () => {
  it('should return data from service', () => {
    const mockData = { app: 'cms-api', version: '1.0.0' };
    const mockService = {
      getData: vi.fn().mockReturnValue(mockData),
    } as unknown as AppService;

    const controller = new AppController(mockService);
    const result = controller.getData();

    expect(result).toBe(mockData);
    expect(mockService.getData).toHaveBeenCalledTimes(1);
  });
});