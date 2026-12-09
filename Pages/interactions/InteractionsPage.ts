import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export type InteractionRoute =
  | 'sortable'
  | 'selectable'
  | 'resizable'
  | 'droppable'
  | 'dragabble';

const readinessSelectors: Record<InteractionRoute, string> = {
  sortable: '#demo-tabpane-list .list-group-item[draggable="true"]',
  selectable: '#verticalListContainer .list-group-item',
  resizable: '#resizableBoxWithRestriction',
  droppable: '#draggable',
  dragabble: '#dragBox',
};

export class InteractionsPage extends BasePage {
  readonly locator: (selector: string) => Locator;

  constructor(page: Page) {
    super(page);
    this.locator = (selector) => page.locator(selector);
  }

  async navigate(route: InteractionRoute): Promise<void> {
    await this.navigateTo(`/${route}`);
    await this.page.waitForLoadState('networkidle');
    await this.page.locator(readinessSelectors[route]).first().waitFor({
      state: 'visible',
    });
  }
}
