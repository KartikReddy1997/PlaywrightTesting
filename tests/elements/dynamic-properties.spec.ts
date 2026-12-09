import { test } from '../../fixtures/testFixtures';

test('waits for controls to change dynamically', async ({
  dynamicPropertiesPage,
}) => {
  await dynamicPropertiesPage.navigate();
  await dynamicPropertiesPage.expectDelayedProperties();
});
