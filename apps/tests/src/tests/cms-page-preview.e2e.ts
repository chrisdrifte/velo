import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';
import { cmsTest } from '../fixtures/cmsTest';

cmsTest(
  '@smoke @cms ‣ create page → preview → see content (text-only)',
  async ({ api, homeScreen, pagePreviewScreen }) => {
    const cmsPage = cmsPageBuilder();

    await api.createPage(cmsPage.name, cmsPage.content);

    await homeScreen.open();
    await homeScreen.clickPreviewButtonFor(cmsPage.name);

    await pagePreviewScreen.expectCorrectUrl();
    await pagePreviewScreen.expectContentVisible(cmsPage.content);
  }
);
