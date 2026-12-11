import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class RadioButtonPage extends BasePage {
  readonly yesRadio: Locator;

  constructor(page: Page) {
    super(page);
    this.yesRadio = page.locator('#yesRadio');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/radio-button');
  }

  async selectYes(): Promise<void> {
    await this.yesRadio.scrollIntoViewIfNeeded();
    await this.actions.click(this.page.locator('label[for="yesRadio"]'));
  }

  async expectYesSelected(): Promise<void> {
    await this.actions.expectChecked(this.yesRadio);
    await this.actions.expectText(this.page.locator('.text-success'), 'Yes');
  }
}
