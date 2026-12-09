import { test, expect } from '../../fixtures/testFixtures';
import { readCsv } from '../../Utils/csvReader';

interface PracticeFormData {
  firstName: string;
  lastName: string;
  email: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  dateOfBirth: string;
  subject: string;
  hobby: string;
  pictureName: string;
  currentAddress: string;
  state: string;
  city: string;
}

const practiceFormRows = readCsv<PracticeFormData>(
  'test-data/practice-form.csv',
);

for (const [index, row] of practiceFormRows.entries()) {
  test(`submits practice form with CSV data row ${index + 1}`, async ({
    practiceFormPage,
  }) => {
    await practiceFormPage.navigate();
    await practiceFormPage.firstName.fill(row.firstName);
    await practiceFormPage.lastName.fill(row.lastName);
    await practiceFormPage.email.fill(row.email);
    await practiceFormPage.selectGender(row.gender);
    await practiceFormPage.mobile.fill(row.mobile);
    await practiceFormPage.dateOfBirth.fill(row.dateOfBirth);
    await practiceFormPage.dateOfBirth.press('Enter');
    await practiceFormPage.subjects.fill(row.subject);
    await practiceFormPage.subjects.press('Enter');
    await practiceFormPage.hobbies
      .getByText(row.hobby, { exact: true })
      .click();
    await practiceFormPage.upload.setInputFiles({
      name: row.pictureName,
      mimeType: 'text/plain',
      buffer: Buffer.from('public demoqa test attachment'),
    });
    await practiceFormPage.currentAddress.fill(row.currentAddress);
    await practiceFormPage.selectStateAndCity(row.state, row.city);
    await practiceFormPage.submit();

    await expect(practiceFormPage.confirmation).toBeVisible();
    await expect(practiceFormPage.confirmation).toContainText(
      `${row.firstName} ${row.lastName}`,
    );
    await expect(practiceFormPage.confirmation).toContainText(row.email);
    await expect(practiceFormPage.confirmation).toContainText(row.gender);
    await expect(practiceFormPage.confirmation).toContainText(row.pictureName);
    await expect(practiceFormPage.confirmation).toContainText(
      `${row.state} ${row.city}`,
    );
  });
}

test('requires core fields before the practice form can be submitted', async ({
  practiceFormPage,
}) => {
  await practiceFormPage.navigate();
  await practiceFormPage.submit();
  await expect(practiceFormPage.firstName).toHaveJSProperty('validity.valid', false);
  await expect(practiceFormPage.mobile).toHaveJSProperty('validity.valid', false);
});
