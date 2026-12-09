import { test, expect } from '../../fixtures/testFixtures';

test('searches the public catalog and opens a book detail page', async ({
  bookStorePage,
  page,
}) => {
  await bookStorePage.navigateToStore();
  await expect(bookStorePage.table).toBeVisible();
  await bookStorePage.searchForBook('Git Pocket Guide');
  const bookRow = bookStorePage.bookRow('Git Pocket Guide');
  await expect(bookRow).toBeVisible();
  await expect(bookStorePage.table.getByRole('row')).toHaveCount(2);
  await bookRow.getByRole('link', { name: 'Git Pocket Guide' }).click();
  const bookDetails = page.locator('#title-wrapper');
  await expect(bookDetails).toContainText('Git Pocket Guide');
  await expect(page.locator('body')).toContainText('ISBN: 9781449325862');
});

test('shows validation on the public login form without relying on credentials', async ({
  bookStorePage,
}) => {
  await bookStorePage.navigateToLogin();
  await bookStorePage.loginSubmit.click();
  await expect(bookStorePage.username).toHaveJSProperty('validity.valid', false);
  await expect(bookStorePage.password).toHaveJSProperty('validity.valid', false);
});
