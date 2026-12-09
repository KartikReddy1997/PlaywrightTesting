import { Page } from '@playwright/test';
import { CommonActions } from '../Utils/commonActions';

export abstract class BasePage {
  protected readonly actions: CommonActions;

  protected constructor(protected readonly page: Page) {
    this.actions = new CommonActions(page);
  }

  protected async navigateTo(path: string): Promise<void> {
    await this.actions.navigateTo(path);
  }
}
