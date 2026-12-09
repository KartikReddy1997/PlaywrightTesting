import { test } from '../../fixtures/testFixtures';

test('performs double, right, and normal clicks', async ({ buttonsPage }) => {
  await buttonsPage.navigate();
  await buttonsPage.doubleClick();
  await buttonsPage.rightClick();
  await buttonsPage.clickNormally();
});
