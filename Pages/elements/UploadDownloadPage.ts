import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class UploadDownloadPage extends BasePage {
  readonly downloadLink: Locator;
  readonly uploadInput: Locator;
  readonly uploadedFilePath: Locator;

  constructor(page: Page) {
    super(page);
    this.downloadLink = page.getByRole('button', { name: 'Download' });
    this.uploadInput = page.locator('#uploadFile');
    this.uploadedFilePath = page.locator('#uploadedFilePath');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/upload-download');
  }

  async uploadTextFile(): Promise<void> {
    await this.actions.uploadFile(this.uploadInput, {
      name: 'test-upload.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('Playwright upload test'),
    });
  }

  async clickDownload(): Promise<void> {
    await this.actions.click(this.downloadLink);
  }
}
