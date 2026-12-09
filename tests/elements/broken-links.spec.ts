import { expect, test } from '../../fixtures/testFixtures';

test('identifies valid and broken links and images', async ({
  brokenLinksPage,
  request,
}) => {
  await brokenLinksPage.navigate();

  await expect(brokenLinksPage.validLink).toBeVisible();
  await expect(brokenLinksPage.brokenLink).toBeVisible();

  const validHref = await brokenLinksPage.validLink.getAttribute('href');
  const brokenHref = await brokenLinksPage.brokenLink.getAttribute('href');
  expect(validHref).toBeTruthy();
  expect(brokenHref).toBeTruthy();

  const [validResponse, brokenResponse] = await Promise.all([
    request.get(new URL(validHref!, 'https://demoqa.com').toString()),
    request.get(new URL(brokenHref!, 'https://demoqa.com').toString()),
  ]);
  expect(validResponse.status()).toBeLessThan(400);
  expect(brokenResponse.status()).toBeGreaterThanOrEqual(400);

  await brokenLinksPage.expectBrokenImage();
});
