import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class BrowserWindowsPage extends BasePage {
  readonly newTabButton: Locator;
  readonly newWindowButton: Locator;
  readonly newWindowMessageButton: Locator;

  constructor(page: Page) {
    super(page);
    this.newTabButton = page.locator('#tabButton');
    this.newWindowButton = page.locator('#windowButton');
    this.newWindowMessageButton = page.locator('#messageWindowButton');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/browser-windows');
  }
}
