import type { Page } from '@playwright/test';

export class CmsPagePreviewScreen {
  constructor(private page: Page) {}

  async expectContentVisible(content: string) {
    await this.page
      .getByText(content, { exact: true })
      .waitFor({ state: 'visible' });
  }
}
