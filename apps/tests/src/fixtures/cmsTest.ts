import { test as base, expect } from '@playwright/test';

import { CmsApi } from './CmsApi';
import { CmsHomeScreen } from '../screens/CmsHomeScreen';
import { CmsPageEditScreen } from '../screens/CmsPageEditScreen';
import { CmsPagePreviewScreen } from '../screens/CmsPagePreviewScreen';
import { DamApi } from './DamApi';
import { StorefrontScreen } from '../screens/StorefrontScreen';

export type Urls = {
  cmsUi: string;
  cmsApi: string;
  storefrontUi: string;
  damApi: string;
};

export type Fixtures = {
  urls: Urls;
  api: CmsApi;
  damApi: DamApi;
  homeScreen: CmsHomeScreen;
  pagePreviewScreen: CmsPagePreviewScreen;
  pageEditScreen: CmsPageEditScreen;
  storefrontScreen: StorefrontScreen;
};

export const cmsTest = base.extend<Fixtures>({
  urls: async ({}, use) => {
    const { nodeEnv } = await import('@velo/env');

    await use({
      cmsUi: nodeEnv('CMS_URL_PUBLIC'),
      cmsApi: nodeEnv('CMS_API_URL_PUBLIC'),
      storefrontUi: nodeEnv('STOREFRONT_URL_PUBLIC'),
      damApi: nodeEnv('DAM_API_URL_PUBLIC'),
    });
  },

  api: async ({ request, urls }, use) => {
    await use(new CmsApi(request, urls.cmsApi));
  },

  damApi: async ({ request, urls }, use) => {
    await use(new DamApi(request, urls.damApi));
  },

  homeScreen: async ({ page, urls }, use) => {
    const path = '/';
    await use(new CmsHomeScreen(page, urls.cmsUi + path));
  },

  pagePreviewScreen: async ({ page, urls }, use) => {
    const path = '/page-preview';
    await use(new CmsPagePreviewScreen(page, urls.cmsUi + path));
  },

  pageEditScreen: async ({ page, urls }, use) => {
    const path = '/page-edit';
    await use(new CmsPageEditScreen(page, urls.cmsUi + path));
  },

  storefrontScreen: async ({ page, urls }, use) => {
    const path = '/';
    await use(new StorefrontScreen(page, urls.storefrontUi + path));
  },
});

export { expect };
