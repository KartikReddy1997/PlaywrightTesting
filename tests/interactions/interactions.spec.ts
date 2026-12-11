import { test, expect } from '../../fixtures/testFixtures';

test('reorders sortable items by drag and drop', async ({ interactionsPage }) => {
  await interactionsPage.navigate('sortable');
  const items = interactionsPage.locator('#demo-tabpane-list .list-group-item');
  const originalFirst = await items.first().innerText();
  await items.first().dragTo(items.nth(5), { steps: 10 });
  await expect(items.first()).not.toHaveText(originalFirst);
  await expect(items).toHaveCount(6);
});

test('selects items in both selectable layouts', async ({ interactionsPage }) => {
  await interactionsPage.navigate('selectable');
  const firstListItem = interactionsPage.locator('#verticalListContainer .list-group-item').first();
  await firstListItem.click();
  await expect(firstListItem).toHaveClass(/active/);

  await interactionsPage.locator('#demo-tab-grid').click();
  const gridItem = interactionsPage.locator('#gridContainer .list-group-item').first();
  await gridItem.click();
  await expect(gridItem).toHaveClass(/active/);
});

test('resizes a bounded box', async ({ interactionsPage, page }) => {
  await interactionsPage.navigate('resizable');
  const box = interactionsPage.locator('#resizableBoxWithRestriction');
  const before = await box.boundingBox();
  if (!before) throw new Error('Resizable box has no visible bounding box');
  await page.mouse.move(before.x + before.width - 4, before.y + before.height - 4);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width + 40, before.y + before.height + 35, {
    steps: 5,
  });
  await page.mouse.up();
  const after = await box.boundingBox();
  expect(after?.width).toBeGreaterThan(before.width);
  expect(after?.height).toBeGreaterThanOrEqual(150);
  expect(after?.height).toBeLessThanOrEqual(300);
});

test('drops an item and verifies the target update', async ({ interactionsPage, page }) => {
  await interactionsPage.navigate('droppable');
  const simpleTab = page.getByRole('tabpanel', { name: 'Simple' });
  const source = interactionsPage.locator('#draggable');
  const target = simpleTab.locator('#droppable');
  await source.dragTo(target, { steps: 10 });  
  await expect(target).toContainText('Dropped!');
});

test('drags the free-movement draggable', async ({ interactionsPage, page }) => {
  await interactionsPage.navigate('dragabble');
  const box = interactionsPage.locator('#dragBox');
  const before = await box.boundingBox();
  if (!before) throw new Error('Draggable box has no visible bounding box');
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    before.x + before.width / 2 + 120,
    before.y + before.height / 2 + 100,
    { steps: 10 },
  );
  await page.mouse.up();
  const after = await box.boundingBox();
  expect(after?.x).not.toBe(before.x);
  expect(after?.y).not.toBe(before.y);
});
