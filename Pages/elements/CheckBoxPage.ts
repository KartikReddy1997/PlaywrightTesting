import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class CheckBoxPage extends BasePage {
  readonly expandHome: Locator;

  constructor(page: Page) {
    super(page);
    this.expandHome = page.locator('.rc-tree-switcher_close').first();
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/checkbox');
  }

  async selectDesktop(): Promise<void> {
    await this.actions.click(this.expandHome);
    const desktopCheckbox = this.page
      .getByRole('treeitem', { name: /Desktop/ })
      .getByRole('checkbox');
    await this.actions.check(desktopCheckbox);
  }

  async selectHome(): Promise<void> {
    const homeCheckbox = this.page
      .getByRole('treeitem', { name: /Select Home/ })
      .getByRole('checkbox');
    await this.actions.check(homeCheckbox);
  }

  async expectDesktopSelected(): Promise<void> {
    await this.actions.expectText(this.page.locator('#result'), 'desktop');
  }

  async expectHomeSelected(): Promise<void> {
    await this.actions.expectText(this.page.locator('#result'), 'home');
  }
}
