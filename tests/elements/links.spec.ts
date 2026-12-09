import { expect, test } from '../../fixtures/testFixtures';

test('opens the DemoQA home link in a new tab', async ({ linksPage, page }) => {
  await linksPage.navigate();

  const popupPromise = page.waitForEvent('popup');
  await linksPage.openHomeLink();
  const popup = await popupPromise;

  await expect(popup).toHaveURL(/demoqa\.com/);
  await popup.close();
});
