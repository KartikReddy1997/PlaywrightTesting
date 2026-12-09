import { expect, Locator, Page } from '@playwright/test';

export interface FieldValue {
  locator: Locator;
  value: string;
}

export class CommonActions {
  constructor(private readonly page: Page) {}

  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async click(
    locator: Locator,
    options?: Parameters<Locator['click']>[0],
  ): Promise<void> {
    await locator.click(options);
  }

  async doubleClick(locator: Locator): Promise<void> {
    await locator.dblclick();
  }

  async fill(locator: Locator, value: string): Promise<void> {
    await locator.fill(value);
  }

  async fillFields(fields: readonly FieldValue[]): Promise<void> {
    for (const field of fields) {
      await this.fill(field.locator, field.value);
    }
  }

  async check(locator: Locator): Promise<void> {
    await locator.check();
  }

  async uncheck(locator: Locator): Promise<void> {
    await locator.uncheck();
  }

  async hover(locator: Locator): Promise<void> {
    await locator.hover();
  }

  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.selectOption(value);
  }

  async uploadFile(
    locator: Locator,
    files: Parameters<Locator['setInputFiles']>[0],
  ): Promise<void> {
    await locator.setInputFiles(files);
  }

  async submit(button: Locator): Promise<void> {
    await this.click(button);
  }

  async expectVisible(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeVisible(timeout === undefined ? undefined : { timeout });
  }

  async expectText(
    locator: Locator,
    expected: string | RegExp,
  ): Promise<void> {
    await expect(locator).toContainText(expected);
  }

  async expectChecked(locator: Locator): Promise<void> {
    await expect(locator).toBeChecked();
  }

  async expectEnabled(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeEnabled(timeout === undefined ? undefined : { timeout });
  }

  async expectCount(locator: Locator, count: number): Promise<void> {
    await expect(locator).toHaveCount(count);
  }
}
