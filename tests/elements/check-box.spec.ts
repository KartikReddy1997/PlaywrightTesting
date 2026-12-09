import { test } from '../../fixtures/testFixtures';

test('selects a nested checkbox', async ({ checkBoxPage }) => {
  await checkBoxPage.navigate();
  await checkBoxPage.selectDesktop();
  await checkBoxPage.expectDesktopSelected();
});
