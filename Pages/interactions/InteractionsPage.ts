import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export type InteractionRoute =
  | 'sortable'
  | 'selectable'
  | 'resizable'
  | 'droppable'
  | 'dragabble';

export class InteractionsPage extends BasePage {
  readonly locator: (selector: string) => Locator;

  constructor(page: Page) {
    super(page);
    this.locator = (selector) => page.locator(selector);
  }

  async navigate(route: InteractionRoute): Promise<void> {
    await this.navigateTo(`/${route}`);
    await this.page.waitForLoadState('networkidle');
  }
}
