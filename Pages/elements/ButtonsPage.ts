import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ButtonsPage extends BasePage {
  readonly doubleClickButton: Locator;
  readonly rightClickButton: Locator;
  readonly dynamicClickButton: Locator;

  constructor(page: Page) {
    super(page);
    this.doubleClickButton = page.locator('#doubleClickBtn');
    this.rightClickButton = page.locator('#rightClickBtn');
    this.dynamicClickButton = page.getByRole('button', {
      name: 'Click Me',
      exact: true,
    });
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/buttons');
  }

  async doubleClick(): Promise<void> {
    await this.actions.doubleClick(this.doubleClickButton);
    await this.actions.expectText(
      this.page.locator('#doubleClickMessage'),
      'You have done a double click',
    );
  }

  async rightClick(): Promise<void> {
    await this.actions.click(this.rightClickButton, { button: 'right' });
    await this.actions.expectText(
      this.page.locator('#rightClickMessage'),
      'You have done a right click',
    );
  }

  async clickNormally(): Promise<void> {
    await this.actions.click(this.dynamicClickButton);
    await this.actions.expectText(
      this.page.locator('#dynamicClickMessage'),
      'You have done a dynamic click',
    );
  }
}
