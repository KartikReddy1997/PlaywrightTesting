import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export type WidgetRoute =
  | 'accordian'
  | 'auto-complete'
  | 'date-picker'
  | 'slider'
  | 'progress-bar'
  | 'tabs'
  | 'tool-tips'
  | 'menu'
  | 'select-menu';

export class WidgetsPage extends BasePage {
  readonly locator: (selector: string) => Locator;

  constructor(page: Page) {
    super(page);
    this.locator = (selector) => page.locator(selector);
  }

  async navigate(route: WidgetRoute): Promise<void> {
    await this.navigateTo(`/${route}`);
  }
}
