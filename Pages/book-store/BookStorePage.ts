import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class BookStorePage extends BasePage {
  readonly search: Locator;
  readonly table: Locator;
  readonly loginButton: Locator;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginSubmit: Locator;
  readonly loginError: Locator;

  constructor(page: Page) {
    super(page);
    this.search = page.locator('#searchBox');
    this.table = page.getByRole('table');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.username = page.locator('#userName');
    this.password = page.locator('#password');
    this.loginSubmit = page.locator('#login');
    this.loginError = page.locator('#name');
  }

  async navigateToStore(): Promise<void> {
    await this.navigateTo('/books');
  }

  async navigateToLogin(): Promise<void> {
    await this.navigateTo('/login');
  }

  async searchForBook(title: string): Promise<void> {
    await this.actions.fill(this.search, title);
  }

  bookRow(title: string): Locator {
    return this.table.getByRole('row').filter({ hasText: title });
  }
}
