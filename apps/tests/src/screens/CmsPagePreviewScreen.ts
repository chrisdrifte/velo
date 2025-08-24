import type { Page } from '@playwright/test';

export class CmsPagePreviewScreen {
  constructor(private page: Page) {}

  async clickEditButton() {
    const btn = this.page.getByRole('button', { name: 'Edit' });
    await btn.click();
  }

  async expectContentVisible(content: string) {
    await this.page.getByText(content).waitFor({ state: 'visible' });
  }
}
