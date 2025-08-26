import type { Page } from '@playwright/test';

export class StorefrontScreen {
  constructor(
    private page: Page,
    private url: string,
  ) {}

  async open(path: string) {
    await this.page.goto(`${this.url}${path}`);
  }

  async expectContentVisible(content: string | RegExp) {
    await this.page
      .getByText(content)
      .first()
      .waitFor({ state: 'visible', timeout: 600_000 });
  }
}
