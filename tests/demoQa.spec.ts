import { test, expect } from '@playwright/test';
import { CheckBoxPage } from '../Pages/elements/CheckBoxPage';
import { ElementsPage } from '../Pages/elements/ElementsPage';
import { RadioButtonPage } from '../Pages/elements/RadioButtonPage';
import { TextBoxPage } from '../Pages/elements/TextBoxPage';
import { captureScreenshot } from '../Utils/screenShotHealper';

test('navigate to DemoQA website', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
});

test('validate Elements link', async ({ page }, testInfo) => {
  const elements = new ElementsPage(page);
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Elements' })).toBeVisible();

  await page.getByRole('link', { name: 'Elements' }).click();
  await expect(page).toHaveURL(/\/elements$/);

  await elements.openTextBox();
  const textBox = new TextBoxPage(page);
  const formData = {
    fullName: 'Full name',
    email: 'mail@gmai.com',
    currentAddress: 'Street number,locality,city',
    permanentAddress: 'ahosfhawy',
  };
  await textBox.fillForm(formData);
  await textBox.submit();
  await textBox.expectSubmittedData(formData);

  await elements.openCheckBox();
  const checkBox = new CheckBoxPage(page);
  await checkBox.selectHome();
  await checkBox.expectHomeSelected();
  await captureScreenshot(page, testInfo, 'checkBox selected');

  await elements.openRadioButton();
  const radioButton = new RadioButtonPage(page);
  await radioButton.selectYes();
  await radioButton.expectYesSelected();
  await captureScreenshot(page, testInfo, 'radio button selected');
});
