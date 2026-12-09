import { readCsv } from '../../Utils/csvReader';
import { test } from '../../fixtures/testFixtures';
import { TextBoxFormData } from '../../Pages/elements/TextBoxPage';

const textBoxRows = readCsv<TextBoxFormData>('test-data/text-box.csv');

for (const [index, row] of textBoxRows.entries()) {
  test(`text box submits CSV data row ${index + 1}`, async ({ textBoxPage }) => {
    await textBoxPage.navigate();
    await textBoxPage.fillForm(row);
    await textBoxPage.submit();
    await textBoxPage.expectSubmittedData(row);
  });
}
