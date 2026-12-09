import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface TextBoxFormData {
  fullName: string;
  email: string;
  currentAddress: string;
  permanentAddress: string;
}

export class TextBoxPage extends BasePage {
  readonly fullName: Locator;
  readonly email: Locator;
  readonly currentAddress: Locator;
  readonly permanentAddress: Locator;
  readonly submitButton: Locator;
  readonly output: Locator;

  constructor(page: Page) {
    super(page);
    this.fullName = page.locator('#userName');
    this.email = page.locator('#userEmail');
    this.currentAddress = page.locator('#currentAddress');
    this.permanentAddress = page.locator('#permanentAddress');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.output = page.locator('#output');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/text-box');
  }

  async fillForm(data: TextBoxFormData): Promise<void> {
    await this.actions.fillFields([
      { locator: this.fullName, value: data.fullName },
      { locator: this.email, value: data.email },
      { locator: this.currentAddress, value: data.currentAddress },
      { locator: this.permanentAddress, value: data.permanentAddress },
    ]);
  }

  async submit(): Promise<void> {
    await this.actions.submit(this.submitButton);
  }

  async expectSubmittedData(data: TextBoxFormData): Promise<void> {
    await expect(this.output).toContainText(`Name:${data.fullName}`);
    await expect(this.output).toContainText(`Email:${data.email}`);
    await expect(this.output).toContainText(
      `Current Address :${data.currentAddress}`,
    );
    await expect(this.output).toContainText(
      `Permananet Address :${data.permanentAddress}`,
    );
  }
}
