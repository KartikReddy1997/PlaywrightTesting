import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DynamicPropertiesPage extends BasePage {
  readonly enableAfterDelay: Locator;
  readonly visibleAfterDelay: Locator;
  readonly colorChange: Locator;

  constructor(page: Page) {
    super(page);
    this.enableAfterDelay = page.getByRole('button', {
      name: 'Will enable 5 seconds',
    });
    this.visibleAfterDelay = page.getByRole('button', {
      name: 'Visible After 5 Seconds',
    });
    this.colorChange = page.locator('#colorChange');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/dynamic-properties');
  }

  async expectDelayedProperties(): Promise<void> {
    await this.actions.expectEnabled(this.enableAfterDelay, 10_000);
    await this.actions.expectVisible(this.visibleAfterDelay, 10_000);
    await expect(this.colorChange).toHaveClass(/text-danger/, {
      timeout: 10_000,
    });
  }
}
