import type { Page } from '@playwright/test';
import { getAssociatedButton } from '../helpers/getAssociatedButton';
import { getAssociatedTextbox } from '../helpers/getAssociatedTextbox';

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
      .first()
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

  async clickCreatePageButton() {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Create Page', 'Pages');
    await btn.click();
  }

  async waitForCreatePageDialog() {
    await this.waitForText('Create Page');
  }

  async updatePageNameField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'Name');
    await textbox.pressSequentially(newContent);
  }

  async clickCreatePageDialogSaveButton() {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Save', 'Create Page');
    await btn.click();
  }
}
