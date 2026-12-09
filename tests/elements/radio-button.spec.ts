import { test } from '../../fixtures/testFixtures';

test('selects the Yes radio button', async ({ radioButtonPage }) => {
  await radioButtonPage.navigate();
  await radioButtonPage.selectYes();
  await radioButtonPage.expectYesSelected();
});
