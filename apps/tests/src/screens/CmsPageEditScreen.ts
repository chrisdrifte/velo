import { expect, type Page } from '@playwright/test';

export class CmsPageEditScreen {
  constructor(
    private page: Page,
    private url: string,
  ) {}

  async open(pageId: string) {
    await this.page.goto(`${this.url}/${pageId}`);
  }

  async waitForText(text: string | RegExp) {
    await this.page
      .getByText(text)
      .first()
      .waitFor({ state: 'visible', timeout: 20_000 });
  }

  async clickAllButtonsWithText(text: string) {
    await this.waitForText(text);

    const buttons = this.page.getByRole('button', { name: text, exact: true });

    const list = await buttons.all();
    for (const btn of list) {
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
    }
  }

  async clickPreviewButton() {
    const btn = this.page.getByRole('button', { name: 'Preview' });
    await btn.click();
  }

  async updateTextbox(currentContent: string, newContent: string) {
    const textbox = this.page
      .getByRole('textbox')
      .filter({ has: this.page.locator(`:scope[value="${currentContent}"]`) });
    await textbox.pressSequentially(newContent);
  }

  async expectContentVisible(content: string | RegExp) {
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
        { timeout: 20_000, intervals: [200, 400, 800] },
      )
      .toBe(true);
  }
}
