import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class PracticeFormPage extends BasePage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly mobile: Locator;
  readonly dateOfBirth: Locator;
  readonly subjects: Locator;
  readonly hobbies: Locator;
  readonly upload: Locator;
  readonly currentAddress: Locator;
  readonly submitButton: Locator;
  readonly confirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.locator('#firstName');
    this.lastName = page.locator('#lastName');
    this.email = page.locator('#userEmail');
    this.mobile = page.locator('#userNumber');
    this.dateOfBirth = page.locator('#dateOfBirthInput');
    this.subjects = page.locator('#subjectsInput');
    this.hobbies = page.locator('#hobbiesWrapper');
    this.upload = page.locator('#uploadPicture');
    this.currentAddress = page.locator('#currentAddress');
    this.submitButton = page.locator('#submit');
    this.confirmation = page.locator('.modal-content');
  }

  async navigate(): Promise<void> {
    await this.navigateTo('/automation-practice-form');
  }

  async selectGender(gender: 'Male' | 'Female' | 'Other'): Promise<void> {
    await this.actions.click(this.page.getByText(gender, { exact: true }));
  }

  async selectStateAndCity(state: string, city: string): Promise<void> {
    await this.actions.click(this.page.locator('#state'));
    await this.actions.click(this.page.getByText(state, { exact: true }));
    await this.actions.click(this.page.locator('#city'));
    await this.actions.click(this.page.getByText(city, { exact: true }));
  }

  async submit(): Promise<void> {
    await this.actions.submit(this.submitButton);
  }
}
