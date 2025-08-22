import { expect, type Page } from '@playwright/test';

export class CmsPageEditScreen {
  constructor(private page: Page) {}

  async expectCorrectUrl() {
    await this.page.waitForURL(/\/page-edit\//i);
  }

  async expectContentVisible(content: string) {
    await expect
      .poll(
        async () => {
          for (const frame of this.page.frames()) {
            const loc = frame.getByText(content, { exact: true });
            if (await loc.count()) {
              try {
                await loc.first().waitFor({ state: 'visible', timeout: 400 });
                return true;
              } catch {
                // found but not yet visible; keep polling
              }
            }
          }
          return false;
        },
        { timeout: 20_000, intervals: [200, 400, 800] }
      )
      .toBe(true);
  }
}
