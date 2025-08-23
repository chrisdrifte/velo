import { test as base, expect } from '@playwright/test';

import { CmsApi } from './cmsApi';
import { CmsHomeScreen } from '../screens/CmsHomeScreen';
import { CmsPageEditScreen } from '../screens/CmsPageEditScreen';
import { CmsPagePreviewScreen } from '../screens/CmsPagePreviewScreen';

export type Urls = { ui: string; api: string };

export type Fixtures = {
  urls: Urls;
  api: CmsApi;
  homeScreen: CmsHomeScreen;
  pagePreviewScreen: CmsPagePreviewScreen;
  pageEditScreen: CmsPageEditScreen;
};

export const cmsTest = base.extend<Fixtures>({
  urls: async ({}, use) => {
    const { nodeEnv } = await import('@velo/env');

    await use({
      ui: nodeEnv('CMS_URL_PUBLIC'),
      api: nodeEnv('CMS_API_URL_PUBLIC'),
    });
  },

  api: async ({ request, urls }, use) => {
    await use(new CmsApi(request, urls.api));
  },

  homeScreen: async ({ page, urls }, use) => {
    await use(new CmsHomeScreen(page, urls.ui));
  },

  pagePreviewScreen: async ({ page }, use) => {
    await use(new CmsPagePreviewScreen(page));
  },

  pageEditScreen: async ({ page }, use) => {
    await use(new CmsPageEditScreen(page));
  },
});

export { expect };
