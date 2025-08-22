import type { Page } from '@playwright/test';
import { getAssociate } from '../helpers/getAssociate';

export class CmsHomeScreen {
  constructor(private page: Page, private uiBase: string) {}

  async open() {
    await this.page.goto(`${this.uiBase}/`);
  }

  async waitForText(text: string) {
    await this.page
      .getByText(text, { exact: true })
      .waitFor({ state: 'visible', timeout: 20_000 });
  }

  async clickPreviewButtonFor(pageName: string) {
    await this.waitForText(pageName);
    const btn = await getAssociate(this.page, 'Preview', pageName);
    await btn.click();
  }
}
