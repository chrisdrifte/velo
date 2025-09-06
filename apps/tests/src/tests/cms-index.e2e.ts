import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';
import { cmsTest } from '../fixtures/cmsTest';

cmsTest('@smoke @cms ‣ create page dialog', async ({ homeScreen }) => {
  const cmsPage = cmsPageBuilder();

  await homeScreen.open();
  await homeScreen.clickCreatePageButton();

  await homeScreen.waitForCreatePageDialog();
  await homeScreen.updatePageNameField(cmsPage.name);
  await homeScreen.clickCreatePageDialogSaveButton();

  // shows toast
  await homeScreen.waitForText('Page created successfully');

  // updates list of pages
  await homeScreen.waitForText(cmsPage.name);
});
