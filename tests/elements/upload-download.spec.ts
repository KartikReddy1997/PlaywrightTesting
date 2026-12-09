import { expect, test } from '../../fixtures/testFixtures';

test('downloads and uploads a file', async ({ uploadDownloadPage, page }) => {
  await uploadDownloadPage.navigate();

  const downloadPromise = page.waitForEvent('download');
  await uploadDownloadPage.clickDownload();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBeTruthy();

  await uploadDownloadPage.uploadTextFile();
  await expect(uploadDownloadPage.uploadedFilePath).toContainText(
    'test-upload.txt',
  );
});
