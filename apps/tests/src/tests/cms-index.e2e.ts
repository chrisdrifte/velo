import { cmsTest, expect } from '../fixtures/cmsTest';

import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';
import { cmsRedirectBuilder } from '../data/builders/cmsRedirectBuilder';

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

cmsTest('@smoke @cms ‣ create redirect dialog', async ({ homeScreen }) => {
  const cmsRedirect = cmsRedirectBuilder({ language: 'en', httpCode: 302 });

  await homeScreen.open();
  await homeScreen.clickCreateRedirectButton();

  await homeScreen.waitForCreateRedirectDialog();
  await homeScreen.updateRedirectLanguageField(cmsRedirect.language);
  await homeScreen.updateRedirectFromField(cmsRedirect.path);
  await homeScreen.updateRedirectToField(cmsRedirect.url);
  await homeScreen.updateRedirectTypeField(cmsRedirect.httpCode);
  await homeScreen.clickCreateRedirectDialogSaveButton();

  // shows toast
  await homeScreen.waitForText('Redirect created successfully');

  // updates list of redirects
  await homeScreen.waitForText(cmsRedirect.language);
  await homeScreen.waitForText(cmsRedirect.path);
  await homeScreen.waitForText(cmsRedirect.url);
  await homeScreen.waitForText(String(cmsRedirect.httpCode));
});

cmsTest(
  '@smoke @cms ‣ create redirect dialog @current',
  async ({ api, homeScreen }) => {
    const cmsRedirect = cmsRedirectBuilder({ language: 'en', httpCode: 302 });

    const createdRedirect = await api.createRedirect(
      cmsRedirect.language,
      cmsRedirect.path,
      cmsRedirect.url,
      cmsRedirect.httpCode,
    );
    expect(createdRedirect?.id).toBeDefined();

    const cmsEditedRedirect = cmsRedirectBuilder({
      language: 'es',
      httpCode: 301,
    });

    await homeScreen.open();

    // included in list of redirects
    await homeScreen.waitForText(cmsRedirect.language);
    await homeScreen.waitForText(cmsRedirect.path);
    await homeScreen.waitForText(cmsRedirect.url);
    await homeScreen.waitForText(String(cmsRedirect.httpCode));

    await homeScreen.clickEditRedirectButtonFor(cmsRedirect.path);

    await homeScreen.waitForEditRedirectDialog();
    await homeScreen.updateRedirectToField(cmsEditedRedirect.url);
    await homeScreen.updateRedirectTypeField(cmsEditedRedirect.httpCode);
    await homeScreen.clickEditRedirectDialogSaveButton();

    // shows toast
    await homeScreen.waitForText('Redirect edited successfully');

    // updates list of redirects
    await homeScreen.waitForText(cmsEditedRedirect.url);
    await homeScreen.waitForText(String(cmsEditedRedirect.httpCode));
  },
);
