import { cmsTest, expect } from '../fixtures/cmsTest';

import { cmsPageBuilder } from '../data/builders/cmsPageBuilder';
import { cmsPageRouteBuilder } from '../data/builders/cmsPageRouteBuilder';
import { cmsRedirectBuilder } from '../data/builders/cmsRedirectBuilder';
import { imageBuilder } from '../data/builders/imageBuilder';

cmsTest('@smoke @cms ‣ create page dialog', async ({ homeScreen }) => {
  const cmsPage = cmsPageBuilder();

  await homeScreen.open();
  await homeScreen.clickCreatePageButton();

  await homeScreen.waitForCreatePageDialog();
  await homeScreen.updateNameField(cmsPage.name);
  await homeScreen.clickSaveButtonFor('Create Page');

  // shows toast
  await homeScreen.waitForText('Page created successfully');

  // updates list of pages
  await homeScreen.waitForText(cmsPage.name);
});

cmsTest(
  '@smoke @cms ‣ create page route dialog',
  async ({ api, homeScreen }) => {
    const cmsPage = cmsPageBuilder();

    const createdPage = await api.createPage(cmsPage.name, cmsPage.content);
    expect(createdPage?.id).toBeDefined();

    const cmsPageRoute = cmsPageRouteBuilder({ pageId: createdPage.id });

    await homeScreen.open();
    await homeScreen.clickCreatePageRouteButton();

    await homeScreen.waitForCreatePageRouteDialog();
    await homeScreen.updateLanguageField(cmsPageRoute.language);
    await homeScreen.updatePathField(cmsPageRoute.path);
    await homeScreen.updatePageField(cmsPage.name);
    await homeScreen.clickSaveButtonFor('Create Page Route');

    // shows toast
    await homeScreen.waitForText('Page Route created successfully');

    // updates list of page routes
    await homeScreen.waitForText(cmsPageRoute.language);
    await homeScreen.waitForText(cmsPageRoute.path);
    await homeScreen.waitForText(cmsPage.name);
  },
);

cmsTest('@smoke @cms ‣ create redirect dialog', async ({ homeScreen }) => {
  const cmsRedirect = cmsRedirectBuilder({ language: 'en', httpCode: 302 });

  await homeScreen.open();
  await homeScreen.clickCreateRedirectButton();

  await homeScreen.waitForCreateRedirectDialog();
  await homeScreen.updateLanguageField(cmsRedirect.language);
  await homeScreen.updateFromField(cmsRedirect.path);
  await homeScreen.updateToField(cmsRedirect.url);
  await homeScreen.updateRedirectTypeField(cmsRedirect.httpCode);
  await homeScreen.clickSaveButtonFor('Create Redirect');

  // shows toast
  await homeScreen.waitForText('Redirect created successfully');

  // updates list of redirects
  await homeScreen.waitForText(cmsRedirect.language);
  await homeScreen.waitForText(cmsRedirect.path);
  await homeScreen.waitForText(cmsRedirect.url);
  await homeScreen.waitForText(String(cmsRedirect.httpCode));
});

cmsTest(
  '@smoke @cms ‣ update page route dialog',
  async ({ api, homeScreen }) => {
    const cmsPageOne = cmsPageBuilder();

    const createdPageOne = await api.createPage(
      cmsPageOne.name,
      cmsPageOne.content,
    );
    expect(createdPageOne?.id).toBeDefined();

    const cmsPageTwo = cmsPageBuilder();

    const createdPageTwo = await api.createPage(
      cmsPageTwo.name,
      cmsPageTwo.content,
    );
    expect(createdPageTwo?.id).toBeDefined();

    const cmsPageRoute = cmsPageRouteBuilder({ pageId: createdPageOne.id });

    const createdPageRoute = await api.createPageRoute(
      cmsPageRoute.language,
      cmsPageRoute.path,
      cmsPageRoute.pageId,
    );
    expect(createdPageRoute?.id).toBeDefined();

    await homeScreen.open();

    // included in list of redirects
    await homeScreen.waitForText(cmsPageRoute.language);
    await homeScreen.waitForText(cmsPageRoute.path);
    await homeScreen.waitForText(cmsPageOne.name);

    await homeScreen.clickEditPageRouteButtonFor(cmsPageRoute.path);

    await homeScreen.waitForEditPageRouteDialog();
    await homeScreen.updatePageField(cmsPageTwo.name);
    await homeScreen.clickSaveButtonFor('Edit Page Route');

    // shows toast
    await homeScreen.waitForText('Page Route edited successfully');

    // updates list of page routes
    await homeScreen.waitForText(cmsPageRoute.language);
    await homeScreen.waitForText(cmsPageRoute.path);
    await homeScreen.waitForText(cmsPageTwo.name);
  },
);

cmsTest('@smoke @cms ‣ update redirect dialog', async ({ api, homeScreen }) => {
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
  await homeScreen.updateToField(cmsEditedRedirect.url);
  await homeScreen.updateRedirectTypeField(cmsEditedRedirect.httpCode);
  await homeScreen.clickSaveButtonFor('Edit Redirect');

  // shows toast
  await homeScreen.waitForText('Redirect edited successfully');

  // updates list of redirects
  await homeScreen.waitForText(cmsEditedRedirect.url);
  await homeScreen.waitForText(String(cmsEditedRedirect.httpCode));
});

cmsTest(
  '@smoke @cms ‣ unlink page route dialog',
  async ({ api, homeScreen }) => {
    const cmsPage = cmsPageBuilder();

    const createdPage = await api.createPage(cmsPage.name, cmsPage.content);
    expect(createdPage?.id).toBeDefined();

    const cmsPageRoute = cmsPageRouteBuilder({ pageId: createdPage.id });

    const createdPageRoute = await api.createPageRoute(
      cmsPageRoute.language,
      cmsPageRoute.path,
      cmsPageRoute.pageId,
    );
    expect(createdPageRoute?.id).toBeDefined();

    const cmsRedirect = cmsRedirectBuilder();

    await homeScreen.open();

    // included in list of redirects
    await homeScreen.waitForText(cmsPageRoute.language);
    await homeScreen.waitForText(cmsPageRoute.path);
    await homeScreen.waitForText(cmsPage.name);

    await homeScreen.clickUnlinkPageRouteButtonFor(cmsPageRoute.path);

    await homeScreen.waitForUnlinkPageRouteDialog();
    await homeScreen.updateToField(cmsRedirect.url);
    await homeScreen.clickDeleteButtonFor('Unlink Page Route');

    // shows toast
    await homeScreen.waitForText('Page Route unlinked successfully');

    // updates list of page routes/redirects
    await homeScreen.waitForText(cmsPageRoute.language);
    await homeScreen.waitForText(cmsPageRoute.path);
    await homeScreen.waitForText(cmsRedirect.url);
  },
);

cmsTest('@smoke @cms ‣ unlink redirect dialog', async ({ api, homeScreen }) => {
  const cmsRedirect = cmsRedirectBuilder();

  const createdRedirect = await api.createRedirect(
    cmsRedirect.language,
    cmsRedirect.path,
    cmsRedirect.url,
    cmsRedirect.httpCode,
  );
  expect(createdRedirect?.id).toBeDefined();

  const cmsPage = cmsPageBuilder();

  const createdPage = await api.createPage(cmsPage.name, cmsPage.content);
  expect(createdPage?.id).toBeDefined();

  await homeScreen.open();

  // included in list of redirects
  await homeScreen.waitForText(cmsRedirect.language);
  await homeScreen.waitForText(cmsRedirect.path);
  await homeScreen.waitForText(cmsRedirect.url);
  await homeScreen.waitForText(String(cmsRedirect.httpCode));

  await homeScreen.clickUnlinkRedirectButtonFor(cmsRedirect.path);

  await homeScreen.waitForUnlinkRedirectDialog();
  await homeScreen.updatePageField(cmsPage.name);
  await homeScreen.clickDeleteButtonFor('Unlink Redirect');

  // shows toast
  await homeScreen.waitForText('Redirect unlinked successfully');

  // updates list of page routes/redirects
  await homeScreen.waitForText(cmsRedirect.language);
  await homeScreen.waitForText(cmsRedirect.path);
  await homeScreen.waitForText(cmsPage.name);
});

cmsTest('@smoke @cms ‣ upload image @current', async ({ homeScreen }) => {
  const imageAsset = imageBuilder();

  await homeScreen.open();
  await homeScreen.clickUploadNewAssetButton();

  await homeScreen.waitForUploadNewAssetDialog();
  await homeScreen.updateLanguageField(imageAsset.language);
  await homeScreen.updateFileField(imageAsset.file);
  await homeScreen.clickUploadButtonFor('Upload New Asset');

  // Expect a success toast to appear
  await homeScreen.waitForText('Asset uploaded successfully');

  // Expect the new asset’s filename to appear in the asset list
  const originalName = imageAsset.file.name;
  const name = originalName.replace(/\.([a-z0-9]+)$/, '');

  await homeScreen.waitForText(name);
});

cmsTest(
  '@smoke @cms ‣ upload image translation',
  async ({ damApi, homeScreen }) => {
    const imageEnAsset = imageBuilder({ language: 'en' });
    const imageEsAsset = imageBuilder({ language: 'es' });

    const createdImage = await damApi.createImage(imageEnAsset);

    await homeScreen.open();

    // included in list of assets
    await homeScreen.clickAssetButtonFor(createdImage.name);
    await homeScreen.clickUploadTranslatedAssetButton();

    await homeScreen.waitForUploadTranslatedAssetDialog();
    await homeScreen.updateLanguageField(imageEsAsset.language);
    await homeScreen.updateFileField(imageEsAsset.file);
    await homeScreen.clickUploadButtonFor('Upload Translated Asset');

    // Expect a success toast to appear
    await homeScreen.waitForText('Asset uploaded successfully');

    // Expect the new asset’s filename to appear in the asset list
    await homeScreen.waitForText(createdImage.name);
  },
);
