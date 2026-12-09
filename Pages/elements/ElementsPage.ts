import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ElementsPage extends BasePage {
  readonly textBoxLink: Locator;
  readonly checkBoxLink: Locator;
  readonly radioButtonLink: Locator;

  constructor(page: Page) {
    super(page);
    this.textBoxLink = page.getByRole('link', { name: 'Text Box' });
    this.checkBoxLink = page.getByRole('link', { name: 'Check Box' });
    this.radioButtonLink = page.getByRole('link', { name: 'Radio Button' });
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/elements');
  }

  async openTextBox(): Promise<void> {
    await this.actions.click(this.textBoxLink);
  }

  async openCheckBox(): Promise<void> {
    await this.actions.click(this.checkBoxLink);
  }

  async openRadioButton(): Promise<void> {
    await this.actions.click(this.radioButtonLink);
  }
}
