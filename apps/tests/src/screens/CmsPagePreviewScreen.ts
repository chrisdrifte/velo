import type { Page } from '@playwright/test';

export class CmsPagePreviewScreen {
  constructor(
    private page: Page,
    private url: string,
  ) {}

  async open(pageId: string) {
    await this.page.goto(`${this.url}/${pageId}`);
  }

  async clickEditButton() {
    const btn = this.page.getByRole('button', { name: 'Edit' });
    await btn.click();
  }

  async clickPublishButton() {
    const btn = this.page.getByRole('button', { name: 'Publish' });
    await btn.click();
  }

  async expectContentVisible(content: string | RegExp) {
    await this.page
      .getByText(content)
      .first()
      .waitFor({ state: 'visible', timeout: 20_000 });
  }
}
