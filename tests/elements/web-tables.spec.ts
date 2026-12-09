import { test } from '../../fixtures/testFixtures';
import { WebTableRow } from '../../Pages/elements/WebTablesPage';

const tableData: WebTableRow = {
  firstName: 'Framework',
  lastName: 'User',
  email: 'framework.user@example.com',
  age: '31',
  salary: '62000',
  department: 'QA',
};

test('adds, searches, edits, and deletes a table row', async ({
  webTablesPage,
}) => {
  await webTablesPage.navigate();
  await webTablesPage.addRow(tableData);
  await webTablesPage.searchFor(tableData.firstName);
  await webTablesPage.expectRowVisible(tableData);
  await webTablesPage.editRow(tableData.firstName, 'Engineering');
  await webTablesPage.expectRowVisible({
    firstName: tableData.firstName,
    email: tableData.email,
  });
  await webTablesPage.deleteRow(tableData.firstName);
  await webTablesPage.expectRowMissing(tableData.firstName);
});
