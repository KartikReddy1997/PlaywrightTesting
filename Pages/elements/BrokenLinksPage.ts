import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class BrokenLinksPage extends BasePage {
  readonly validLink: Locator;
  readonly brokenLink: Locator;
  readonly brokenImage: Locator;

  constructor(page: Page) {
    super(page);
    this.validLink = page.getByRole('link', {
      name: 'Click Here for Valid Link',
    });
    this.brokenLink = page.getByRole('link', {
      name: 'Click Here for Broken Link',
    });
    this.brokenImage = page.locator('img[src$="Toolsqa_1.jpg"]');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/broken');
  }

  async expectBrokenImage(): Promise<void> {
    await this.actions.expectVisible(this.brokenImage);
    await expect
      .poll(
        () =>
          this.brokenImage.evaluate(
            (image) =>
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth === 0,
          ),
        { timeout: 10_000 },
      )
      .toBe(true);
  }
}
