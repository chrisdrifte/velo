import type { Page } from '@playwright/test';
import { getAssociatedButton } from '../helpers/getAssociateButton';

export class CmsHomeScreen {
  constructor(
    private page: Page,
    private url: string,
  ) {}

  async open() {
    await this.page.goto(`${this.url}`);
  }

  async waitForText(text: string) {
    await this.page
      .getByText(text)
      .waitFor({ state: 'visible', timeout: 20_000 });
  }

  async clickPreviewButtonFor(pageName: string) {
    await this.waitForText(pageName);
    const btn = await getAssociatedButton(this.page, 'Preview', pageName);
    await btn.click();
  }

  async clickEditButtonFor(pageName: string) {
    await this.waitForText(pageName);
    const btn = await getAssociatedButton(this.page, 'Edit', pageName);
    await btn.click();
  }
}
