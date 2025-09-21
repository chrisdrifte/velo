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

  async clickCreatePageButton() {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Create Page', 'Pages');
    await btn.click();
  }

  async clickCreatePageRouteButton() {
    await this.waitForText('Page Routes');
    const btn = await getAssociatedButton(
      this.page,
      'Create Page Route',
      'Page Routes',
    );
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

  async clickPreviewPageButtonFor(pageName: string) {
    await this.waitForText(pageName);
    const btn = await getAssociatedButton(this.page, 'Preview', pageName);
    await btn.click();
  }

  async clickEditPageButtonFor(pageName: string) {
    await this.waitForText(pageName);
    const btn = await getAssociatedButton(this.page, 'Edit', pageName);
    await btn.click();
  }

  async clickEditPageRouteButtonFor(path: string) {
    await this.waitForText(path);
    const btn = await getAssociatedButton(this.page, 'Edit Page Route', path);
    await btn.click();
  }

  async clickEditRedirectButtonFor(path: string) {
    await this.waitForText(path);
    const btn = await getAssociatedButton(this.page, 'Edit Redirect', path);
    await btn.click();
  }

  async clickUnlinkPageRouteButtonFor(path: string) {
    await this.waitForText(path);
    const btn = await getAssociatedButton(this.page, 'Unlink Page Route', path);
    await btn.click();
  }

  async clickUnlinkRedirectButtonFor(path: string) {
    await this.waitForText(path);
    const btn = await getAssociatedButton(this.page, 'Unlink Redirect', path);
    await btn.click();
  }

  async waitForCreatePageDialog() {
    await this.waitForText('Create Page');
  }

  async waitForCreatePageRouteDialog() {
    await this.waitForText('Create Page Route');
  }

  async waitForCreateRedirectDialog() {
    await this.waitForText('Create Redirect');
  }

  async waitForEditPageRouteDialog() {
    await this.waitForText('Edit Page Route');
  }

  async waitForEditRedirectDialog() {
    await this.waitForText('Edit Redirect');
  }

  async waitForUnlinkPageRouteDialog() {
    await this.waitForText('Unlink Page Route');
  }

  async waitForUnlinkRedirectDialog() {
    await this.waitForText('Unlink Redirect');
  }

  async updateNameField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'Name');
    await textbox.pressSequentially(newContent);
  }

  async updatePathField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'Path');
    await textbox.pressSequentially(newContent);
  }

  async updateLanguageField(newContent: string) {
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

  async updatePageField(newContent: string) {
    const label = 'Page';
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

  async updateToField(newContent: string) {
    const textbox = await getAssociatedTextbox(this.page, 'To');
    await textbox.pressSequentially(newContent);
  }

  async updateFromField(newContent: string) {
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

  async clickSaveButtonFor(dialogTitle: string) {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Save', dialogTitle);
    await btn.click();
  }

  async clickDeleteButtonFor(dialogTitle: string) {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Delete', dialogTitle);
    await btn.click();
  }

  async clickUploadNewAssetButton() {
    await this.waitForText('Assets');
    const btn = this.page.getByRole('button', { name: 'Upload New Asset' });
    await btn.click();
  }

  async clickAssetButtonFor(name: string) {
    await this.waitForText('Assets');
    const btn = this.page.getByRole('button', { name });
    await btn.click();
  }

  async clickUploadTranslatedAssetButton() {
    await this.waitForText('Assets');
    const btn = this.page.getByRole('button', {
      name: 'Upload Translated Asset',
    });
    await btn.click();
  }

  async waitForUploadNewAssetDialog() {
    await this.waitForText('Upload New Asset');
  }

  async waitForUploadTranslatedAssetDialog() {
    await this.waitForText('Upload Translated Asset');
  }

  async updateFileField(filePayload: {
    name: string;
    mimeType: string;
    buffer: Buffer;
  }) {
    const fileInput = this.page.locator('input[type="file"]');
    await fileInput.setInputFiles(filePayload);
  }

  async clickUploadButtonFor(dialogTitle: string) {
    await this.waitForText('Pages');
    const btn = await getAssociatedButton(this.page, 'Upload', dialogTitle);
    await btn.click();
  }
}
