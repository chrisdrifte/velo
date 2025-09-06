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

  async clickCreateRedirectButton() {
    await this.waitForText('Redirects');
    const btn = await getAssociatedButton(
      this.page,
      'Create Redirect',
      'Redirects',
    );
    await btn.click();
  }

  async clickEditRedirectButtonFor(path: string) {
    await this.waitForText(path);
    const btn = await getAssociatedButton(this.page, 'Edit Redirect', path);
    await btn.click();
  }

  async waitForCreatePageDialog() {
    await this.waitForText('Create Page');
  }

  async waitForCreateRedirectDialog() {
    await this.waitForText('Create Redirect');
  }

  async waitForEditRedirectDialog() {
    await this.waitForText('Edit Redirect');
  }

  async updatePageNameField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'Name');
    await textbox.pressSequentially(newContent);
  }

  async updateRedirectLanguageField(newContent: string) {
    const label = 'Language';
    const optionLabel = newContent.toUpperCase();

    const combobox = this.page.getByRole('combobox', { name: label });
    if (await combobox.count()) {
      await combobox.click();
    } else {
      await this.page.getByRole('button', { name: label }).click();
    }

    await this.page.getByRole('listbox').waitFor({ state: 'visible' });
    await this.page.getByRole('option', { name: optionLabel }).click();
  }

  async updateRedirectToField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'To');
    await textbox.pressSequentially(newContent);
  }

  async updateRedirectFromField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'From');
    await textbox.pressSequentially(newContent);
  }

  async updateRedirectTypeField(newContent: number) {
    const label = 'Type';
    const optionLabel = String(newContent);

    const combobox = this.page.getByRole('combobox', { name: label });
    if (await combobox.count()) {
      await combobox.click();
    } else {
      await this.page.getByRole('button', { name: label }).click();
    }

    await this.page.getByRole('listbox').waitFor({ state: 'visible' });
    await this.page.getByRole('option', { name: optionLabel }).click();
  }

  async clickCreatePageDialogSaveButton() {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Save', 'Create Page');
    await btn.click();
  }

  async clickCreateRedirectDialogSaveButton() {
    await this.waitForText('Redirects');
    const btn = await getAssociatedButton(this.page, 'Save', 'Create Redirect');
    await btn.click();
  }

  async clickEditRedirectDialogSaveButton() {
    await this.waitForText('Redirects');
    const btn = await getAssociatedButton(this.page, 'Save', 'Edit Redirect');
    await btn.click();
  }
}
