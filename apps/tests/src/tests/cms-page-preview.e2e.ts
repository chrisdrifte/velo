import { cmsTest, expect } from '../fixtures/cmsTest';

import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';
import { routeBuilder } from '../data/builders/routeBuilder';

cmsTest(
  '@smoke @cms ‣ create page → preview → see content',
  async ({ api, homeScreen, pagePreviewScreen }) => {
    const cmsPage = cmsPageBuilder();

    await api.createPage(cmsPage.name, cmsPage.content);

    await homeScreen.open();
    await homeScreen.clickPreviewButtonFor(cmsPage.name);

    await pagePreviewScreen.expectContentVisible(cmsPage.content);
  },
);

cmsTest(
  '@smoke @cms ‣ create page → preview → publish → see content',
  async ({ api, pagePreviewScreen, storefrontScreen }) => {
    const cmsPage = cmsPageBuilder();

    const createdPage = await api.createPage(cmsPage.name, cmsPage.content);

    expect(createdPage?.id).toBeDefined();

    const route = routeBuilder({ pageId: createdPage.id });

    const createdRoute = await api.createRoute(
      route.language,
      route.path,
      route.pageId,
    );

    console.log('path', route.path);

    expect(createdRoute?.id).toBeDefined();

    await pagePreviewScreen.open(createdPage!.id as string);

    // admin publishes the page in cms
    await pagePreviewScreen.clickPublishButton();
    await pagePreviewScreen.expectContentVisible(/publishing/i);
    await pagePreviewScreen.expectContentVisible(/republish/i);

    // customer views the page in storefront
    await storefrontScreen.open(route.path);
    await storefrontScreen.expectContentVisible(cmsPage.content);
  },
);
