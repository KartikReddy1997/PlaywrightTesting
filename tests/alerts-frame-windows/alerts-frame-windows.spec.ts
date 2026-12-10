import { test, expect } from '../../fixtures/testFixtures';

test('opens a new browser tab and reads its content', async ({
  browserWindowsPage,
  page,
  context,
}) => {
  await browserWindowsPage.navigate();
  const newTabPromise = context.waitForEvent('page');
  await browserWindowsPage.newTabButton.click();
  const newTab = await newTabPromise;
  await expect(newTab).toHaveURL(/sample$/);
  await expect(newTab.locator('#sampleHeading')).toHaveText('This is a sample page');
  await newTab.close();
});

test('handles standard, delayed, confirmation, and prompt dialogs', async ({
  alertsPage,
  page,
}) => {
  await alertsPage.navigate();

  const alertPromise = page.waitForEvent('dialog');
  const alertClick = alertsPage.alertButton.click();
  const alert = await alertPromise;
  expect(alert.type()).toBe('alert');
  await alert.accept();
  await alertClick;

  const delayedPromise = page.waitForEvent('dialog');
  const delayedClick = alertsPage.timerAlertButton.click();
  const delayed = await delayedPromise;
  expect(delayed.type()).toBe('alert');
  await delayed.accept();
  await delayedClick;

  const confirmPromise = page.waitForEvent('dialog');
  const confirmClick = alertsPage.confirmButton.click();
  const confirmation = await confirmPromise;
  await confirmation.dismiss();
  await confirmClick;
  await expect(alertsPage.confirmResult).toHaveText('You selected Cancel');

  const promptPromise = page.waitForEvent('dialog');
  const promptClick = alertsPage.promptButton.click();
  const prompt = await promptPromise;
  await prompt.accept('DemoQA prompt');
  await promptClick;
  await expect(alertsPage.promptResult).toContainText('DemoQA prompt');
});

test('reads text from regular and nested frames', async ({ framesPage }) => {
  await framesPage.navigateToFrames();
  await expect(framesPage.firstFrame.locator('h1')).toHaveText('This is a sample page');
  await expect(framesPage.secondFrame.locator('h1')).toHaveText('This is a sample page');

  await framesPage.navigateToNestedFrames();
  await expect(framesPage.parentFrame.locator('body')).toContainText('Parent frame');
  await expect(framesPage.childFrame.locator('body')).toContainText('Child Iframe');
});

test('opens, reads, and closes both modal dialogs', async ({ modalDialogsPage }) => {
  await modalDialogsPage.navigate();
  await modalDialogsPage.smallModalButton.click();
  await expect(modalDialogsPage.modal).toContainText('This is a small modal');
  await modalDialogsPage.closeSmallButton.click();
  await expect(modalDialogsPage.modal).toBeHidden();

  await modalDialogsPage.largeModalButton.click();
  await expect(modalDialogsPage.modal).toContainText('Lorem Ipsum');
  await modalDialogsPage.closeLargeButton.click();
  await expect(modalDialogsPage.modal).toBeHidden();
});
