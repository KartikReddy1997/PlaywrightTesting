import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ModalDialogsPage extends BasePage {
  readonly smallModalButton: Locator;
  readonly largeModalButton: Locator;
  readonly modal: Locator;
  readonly closeSmallButton: Locator;
  readonly closeLargeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.smallModalButton = page.locator('#showSmallModal');
    this.largeModalButton = page.locator('#showLargeModal');
    this.modal = page.locator('.modal-content');
    this.closeSmallButton = page.locator('#closeSmallModal');
    this.closeLargeButton = page.locator('#closeLargeModal');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/modal-dialogs');
  }
}
