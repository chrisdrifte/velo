import test from '@playwright/test';
import { uniqueString } from '../../helpers/uniqueString';

export const cmsPageRouteBuilder = (
  overrides?: Partial<{ language: string; path: string; pageId: string }>,
) => ({
  language: overrides?.language ?? `en`,

  path:
    overrides?.path ??
    `/e2e-${uniqueString('content')}-${test.info().parallelIndex}`,

  pageId: overrides?.pageId ?? crypto.randomUUID(),
});
