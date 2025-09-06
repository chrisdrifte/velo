import test from '@playwright/test';
import { uniqueString } from '../../helpers/uniqueString';

export const cmsRedirectBuilder = (
  overrides?: Partial<{
    language: string;
    path: string;
    url: string;
    httpCode: number;
  }>,
) => ({
  language: overrides?.language ?? `**`,
  path:
    overrides?.path ??
    `/e2e-${uniqueString('path')}-${test.info().parallelIndex}`,
  url:
    overrides?.url ??
    `https://example.com/e2e-${uniqueString('url')}-${test.info().parallelIndex}`,
  httpCode: overrides?.httpCode ?? 301,
});
