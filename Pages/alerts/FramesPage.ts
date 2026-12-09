import { FrameLocator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class FramesPage extends BasePage {
  readonly firstFrame: FrameLocator;
  readonly secondFrame: FrameLocator;
  readonly parentFrame: FrameLocator;
  readonly childFrame: FrameLocator;

  constructor(page: Page) {
    super(page);
    this.firstFrame = page.frameLocator('#frame1');
    this.secondFrame = page.frameLocator('#frame2');
    this.parentFrame = page.frameLocator('#frame1');
    this.childFrame = this.parentFrame.frameLocator('iframe');
  }

  async navigateToFrames(): Promise<void> {
    await this.navigateTo('/frames');
  }

  async navigateToNestedFrames(): Promise<void> {
    await this.navigateTo('/nestedframes');
  }
}
