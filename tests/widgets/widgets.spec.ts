import { test, expect } from '../../fixtures/testFixtures';

test('expands accordion sections and collapses the previous section', async ({
  widgetsPage,
  page,
}) => {
  await widgetsPage.navigate('accordian');
  const firstSection = page.getByRole('button', { name: 'What is Lorem Ipsum?' });
  const secondSection = page.getByRole('button', { name: 'Where does it come from?' });
  await expect(firstSection).toHaveAttribute('aria-expanded', 'true');
  await secondSection.click();
  await expect(secondSection).toHaveAttribute('aria-expanded', 'true');
  await expect(firstSection).toHaveAttribute('aria-expanded', 'false');
  await firstSection.click();
  await expect(firstSection).toHaveAttribute('aria-expanded', 'true');
});

test('selects single and multiple autocomplete values', async ({ widgetsPage }) => {
  await widgetsPage.navigate('auto-complete');
  const singleInput = widgetsPage.locator('#autoCompleteSingleInput');
  await singleInput.fill('Red');
  await widgetsPage.locator('.auto-complete__option').filter({ hasText: 'Red' }).click();
  await expect(widgetsPage.locator('.auto-complete__single-value')).toHaveText('Red');

  const multiInput = widgetsPage.locator('#autoCompleteMultipleInput');
  await multiInput.fill('Green');
  await widgetsPage.locator('.auto-complete__option').filter({ hasText: 'Green' }).click();
  await expect(widgetsPage.locator('.auto-complete__multi-value__label')).toHaveText('Green');
});

test('updates the date picker and slider values', async ({ widgetsPage }) => {
  await widgetsPage.navigate('date-picker');
  const dateInput = widgetsPage.locator('#datePickerMonthYearInput');
  await dateInput.fill('10/15/2025');
  await dateInput.press('Enter');
  await expect(dateInput).toHaveValue('10/15/2025');

  await widgetsPage.navigate('slider');
  const slider = widgetsPage.locator('#slider');
  await slider.focus();
  await slider.press('End');
  await expect(slider).toHaveValue('100');
});

test('starts and completes the progress bar', async ({ widgetsPage }) => {
  await widgetsPage.navigate('progress-bar');
  await widgetsPage.locator('#startStopButton').click();
  await expect(widgetsPage.locator('#progressBar')).toContainText('100%', {
    timeout: 15_000,
  });
});

test('changes tabs and reveals nested menu items on hover', async ({ widgetsPage }) => {
  await widgetsPage.navigate('tabs');
  await widgetsPage.locator('#demo-tab-what').click();
  await expect(widgetsPage.locator('#demo-tabpane-what')).toContainText('Lorem Ipsum');

  await widgetsPage.navigate('menu');
  await widgetsPage.locator('a').filter({ hasText: 'Main Item 2' }).hover();
  await expect(widgetsPage.locator('a').filter({ hasText: 'SUB SUB LIST' })).toBeVisible();
});

test('shows tooltips and selects native and custom select options', async ({
  widgetsPage,
  page,
}) => {
  await widgetsPage.navigate('tool-tips');
  const tooltipButton = page.getByRole('button', { name: 'Hover me to see' });
  let previousBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null = null;
  let stableSamples = 0;
  await expect
    .poll(
      async () => {
        const currentBox = await tooltipButton.boundingBox();
        if (!currentBox) {
          previousBox = null;
          stableSamples = 0;
          return false;
        }

        const isStable =
          previousBox !== null &&
          Math.abs(currentBox.x - previousBox.x) < 0.1 &&
          Math.abs(currentBox.y - previousBox.y) < 0.1 &&
          Math.abs(currentBox.width - previousBox.width) < 0.1 &&
          Math.abs(currentBox.height - previousBox.height) < 0.1;
        stableSamples = isStable ? stableSamples + 1 : 0;
        previousBox = currentBox;
        return stableSamples >= 2;
      },
      { timeout: 10_000, intervals: [100, 200, 300] },
    )
    .toBe(true);
  await tooltipButton.hover();
  await expect(page.getByRole('tooltip')).toContainText(
    'You hovered over the Button',
    { timeout: 10_000 },
  );

  await widgetsPage.navigate('select-menu');
  const oldSelect = widgetsPage.locator('#oldSelectMenu');
  await oldSelect.selectOption('2');
  await expect(oldSelect).toHaveValue('2');
  const cars = widgetsPage.locator('#cars');
  await cars.selectOption(['volvo', 'saab']);
  await expect(cars).toHaveValues(['volvo', 'saab']);
  await widgetsPage.locator('#withOptGroup').click();
  await page.getByText('Group 1, option 1', { exact: true }).click();
  await expect(widgetsPage.locator('#withOptGroup')).toContainText('Group 1, option 1');
});
