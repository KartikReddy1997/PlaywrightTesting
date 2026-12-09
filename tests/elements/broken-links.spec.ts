import { expect, test } from '../../fixtures/testFixtures';

test('checks valid and intentionally broken link targets and image', async ({
  brokenLinksPage,
}) => {
  await brokenLinksPage.navigate();

  await expect(brokenLinksPage.validLink).toBeVisible();
  await expect(brokenLinksPage.brokenLink).toBeVisible();

  const validHref = await brokenLinksPage.validLink.getAttribute('href');
  const brokenHref = await brokenLinksPage.brokenLink.getAttribute('href');
  expect(validHref).toBeTruthy();
  expect(brokenHref).toBeTruthy();

  expect(new URL(validHref!).hostname).toBe('demoqa.com');
  const brokenUrl = new URL(brokenHref!);
  expect(brokenUrl.hostname).toBe('the-internet.herokuapp.com');
  expect(brokenUrl.pathname).toBe('/status_codes/500');

  await brokenLinksPage.expectBrokenImage();
});
