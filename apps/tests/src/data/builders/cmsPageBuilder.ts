import test from '@playwright/test';
import { uniqueString } from '../../helpers/uniqueString';

export const cmsPageBuilder = (
  overrides?: Partial<{ name: string; content: string }>
) => ({
  name:
    overrides?.name ??
    `e2e-${uniqueString('name')}-${test.info().parallelIndex}`,

  content:
    overrides?.content ??
    `e2e-${uniqueString('content')}-${test.info().parallelIndex}`,
});
