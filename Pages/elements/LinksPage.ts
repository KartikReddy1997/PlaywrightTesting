import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class LinksPage extends BasePage {
  readonly homeLink: Locator;

  constructor(page: Page) {
    super(page);
    this.homeLink = page.getByRole('link', { name: 'Home', exact: true });
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/links');
  }

  async openHomeLink(): Promise<void> {
    await this.actions.click(this.homeLink);
  }
}
