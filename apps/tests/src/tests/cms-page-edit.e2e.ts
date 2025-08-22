import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';
import { cmsTest } from '../fixtures/cmsTest';

cmsTest(
  '@smoke @cms ‣ create page → edit → see page editor',
  async ({ api, homeScreen, pageEditScreen }) => {
    const cmsPage = cmsPageBuilder();

    await api.createPage(cmsPage.name, cmsPage.content);

    await homeScreen.open();
    await homeScreen.clickEditButtonFor(cmsPage.name);

    await pageEditScreen.expectCorrectUrl();
    await pageEditScreen.expectContentVisible(cmsPage.content);
  }
);
