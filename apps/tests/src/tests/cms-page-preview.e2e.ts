import { APIRequestContext, Page, expect, test } from '@playwright/test';

import { getAssociate } from '../helpers/getAssociate';
import { uniqueString } from '../helpers/uniqueString';

const CMS_URL = process.env.CMS_URL ?? 'http://cms.velo.localhost';
const CMS_API_URL = process.env.CMS_API_URL ?? 'http://cms-api.velo.localhost';

const createTestPage = async (
  request: APIRequestContext,
  testData: { name: string; content: string }
) => {
  const pageName = testData.name;

  const pageData = {
    content: [
      {
        type: 'HeadingBlock',
        props: { children: testData.content, id: 'id' },
      },
    ],
    root: {},
  };

  const res = await request.post(`${CMS_API_URL}/pages`, {
    headers: { 'content-type': 'application/json' },
    data: {
      name: pageName,
      data: pageData,
    },
  });
  expect(res.status(), 'POST /pages should be 2xx').toBeGreaterThanOrEqual(200);
  expect(res.status(), 'POST /pages should be 2xx').toBeLessThan(300);

  return (await res.json()) as { id: string; name: string; data: string };
};

const gotoCmsHome = async (page: Page) => {
  await page.goto(`${CMS_URL}/`);
};

const clickPageButton = async (
  page: Page,
  buttonName: string,
  pageName: string
) => {
  await expect(page.getByText(pageName, { exact: true })).toBeVisible({
    timeout: 20_000,
  });

  const previewButton = await getAssociate(page, buttonName, pageName);
  await previewButton.click();
};

test('create test page → click preview button -> see content', async ({
  page,
  request,
}) => {
  // ARRANGE
  const expectedName = `E2E name ${uniqueString()}`;
  const expectedContent = `E2E content ${uniqueString('expectedContent')}`;

  const testPage = await createTestPage(request, {
    name: expectedName,
    content: expectedContent,
  });

  // ACT
  await gotoCmsHome(page);
  await clickPageButton(page, 'Preview', testPage.name);

  // ASSERT
  await expect(page).toHaveURL(/\/page-preview\//i);
  await expect(page.getByText(expectedContent, { exact: true })).toBeVisible();
});
