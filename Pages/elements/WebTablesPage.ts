import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface WebTableRow {
  firstName: string;
  lastName: string;
  email: string;
  age: string;
  salary: string;
  department: string;
}

export class WebTablesPage extends BasePage {
  readonly addButton: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly age: Locator;
  readonly salary: Locator;
  readonly department: Locator;
  readonly submitButton: Locator;
  readonly searchBox: Locator;
  readonly table: Locator;

  constructor(page: Page) {
    super(page);
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.firstName = page.locator('#firstName');
    this.lastName = page.locator('#lastName');
    this.email = page.locator('#userEmail');
    this.age = page.locator('#age');
    this.salary = page.locator('#salary');
    this.department = page.locator('#department');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.searchBox = page.locator('#searchBox');
    this.table = page.getByRole('table');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/webtables');
  }

  async addRow(row: WebTableRow): Promise<void> {
    await this.actions.click(this.addButton);
    await this.actions.fillFields([
      { locator: this.firstName, value: row.firstName },
      { locator: this.lastName, value: row.lastName },
      { locator: this.email, value: row.email },
      { locator: this.age, value: row.age },
      { locator: this.salary, value: row.salary },
      { locator: this.department, value: row.department },
    ]);
    await this.actions.submit(this.submitButton);
  }

  async searchFor(value: string): Promise<void> {
    await this.actions.fill(this.searchBox, value);
  }

  rowByName(firstName: string): Locator {
    return this.table.getByRole('row').filter({ hasText: firstName });
  }

  async editRow(firstName: string, department: string): Promise<void> {
    const row = this.rowByName(firstName);
    await this.actions.click(row.locator('[title="Edit"]'));
    await this.actions.fillFields([
      { locator: this.department, value: department },
    ]);
    await this.actions.submit(this.submitButton);
  }

  async deleteRow(firstName: string): Promise<void> {
    await this.actions.click(
      this.rowByName(firstName).locator('[title="Delete"]'),
    );
  }

  async expectRowVisible(row: Pick<WebTableRow, 'firstName' | 'email'>): Promise<void> {
    const tableRow = this.rowByName(row.firstName);
    await this.actions.expectText(tableRow, row.email);
  }

  async expectRowMissing(firstName: string): Promise<void> {
    await this.actions.expectCount(this.rowByName(firstName), 0);
  }
}
