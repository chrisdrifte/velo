import { cmsTest, expect } from '../fixtures/cmsTest';

import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';

cmsTest(
  '@smoke @cms ‣ create page → edit → see page editor',
  async ({ api, homeScreen, pageEditScreen }) => {
    const cmsPage = cmsPageBuilder();

    await api.createPage(cmsPage.name, cmsPage.content);

    await homeScreen.open();
    await homeScreen.clickEditButtonFor(cmsPage.name);

    await pageEditScreen.expectContentVisible(cmsPage.content);
  },
);

cmsTest(
  '@smoke @cms ‣ create page → edit → update → saved',
  async ({ api, pageEditScreen, pagePreviewScreen }) => {
    const cmsPage = cmsPageBuilder();

    const createdPage = await api.createPage(cmsPage.name, cmsPage.content);
    expect(createdPage?.id).toBeDefined();

    await pageEditScreen.open(createdPage!.id as string);

    // multiple buttons with no way to identify which is correct, so just click em all
    expect(createdPage.data.content[0].type).toBe('HeadingBlock');
    await pageEditScreen.clickAllButtonsWithText('HeadingBlock');

    const updatedCmsPage = cmsPageBuilder();

    // make changes and wait for autosave
    await pageEditScreen.updateTextbox(cmsPage.content, updatedCmsPage.content);
    await pageEditScreen.expectContentVisible(/unsaved/i);
    await pageEditScreen.expectContentVisible(/saving/i);
    await pageEditScreen.expectContentVisible(/saved/i);

    // changes should be visible in preview
    await pageEditScreen.clickPreviewButton();
    await pagePreviewScreen.expectContentVisible(updatedCmsPage.content);
  },
);
