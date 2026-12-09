import { test as base } from '@playwright/test';
import { ButtonsPage } from '../Pages/elements/ButtonsPage';
import { BrokenLinksPage } from '../Pages/elements/BrokenLinksPage';
import { CheckBoxPage } from '../Pages/elements/CheckBoxPage';
import { DynamicPropertiesPage } from '../Pages/elements/DynamicPropertiesPage';
import { ElementsPage } from '../Pages/elements/ElementsPage';
import { LinksPage } from '../Pages/elements/LinksPage';
import { RadioButtonPage } from '../Pages/elements/RadioButtonPage';
import { TextBoxPage } from '../Pages/elements/TextBoxPage';
import { UploadDownloadPage } from '../Pages/elements/UploadDownloadPage';
import { WebTablesPage } from '../Pages/elements/WebTablesPage';
import { AlertsPage } from '../Pages/alerts/AlertsPage';
import { BrowserWindowsPage } from '../Pages/alerts/BrowserWindowsPage';
import { FramesPage } from '../Pages/alerts/FramesPage';
import { ModalDialogsPage } from '../Pages/alerts/ModalDialogsPage';
import { BookStorePage } from '../Pages/book-store/BookStorePage';
import { PracticeFormPage } from '../Pages/forms/PracticeFormPage';
import { InteractionsPage } from '../Pages/interactions/InteractionsPage';
import { WidgetsPage } from '../Pages/widgets/WidgetsPage';

type TestFixtures = {
  buttonsPage: ButtonsPage;
  checkBoxPage: CheckBoxPage;
  brokenLinksPage: BrokenLinksPage;
  dynamicPropertiesPage: DynamicPropertiesPage;
  elementsPage: ElementsPage;
  linksPage: LinksPage;
  radioButtonPage: RadioButtonPage;
  textBoxPage: TextBoxPage;
  uploadDownloadPage: UploadDownloadPage;
  webTablesPage: WebTablesPage;
  practiceFormPage: PracticeFormPage;
  browserWindowsPage: BrowserWindowsPage;
  alertsPage: AlertsPage;
  framesPage: FramesPage;
  modalDialogsPage: ModalDialogsPage;
  widgetsPage: WidgetsPage;
  interactionsPage: InteractionsPage;
  bookStorePage: BookStorePage;
};

export const test = base.extend<TestFixtures>({
  buttonsPage: async ({ page }, use) => use(new ButtonsPage(page)),
  checkBoxPage: async ({ page }, use) => use(new CheckBoxPage(page)),
  brokenLinksPage: async ({ page }, use) => use(new BrokenLinksPage(page)),
  dynamicPropertiesPage: async ({ page }, use) =>
    use(new DynamicPropertiesPage(page)),
  elementsPage: async ({ page }, use) => use(new ElementsPage(page)),
  linksPage: async ({ page }, use) => use(new LinksPage(page)),
  radioButtonPage: async ({ page }, use) => use(new RadioButtonPage(page)),
  textBoxPage: async ({ page }, use) => use(new TextBoxPage(page)),
  uploadDownloadPage: async ({ page }, use) =>
    use(new UploadDownloadPage(page)),
  webTablesPage: async ({ page }, use) => use(new WebTablesPage(page)),
  practiceFormPage: async ({ page }, use) => use(new PracticeFormPage(page)),
  browserWindowsPage: async ({ page }, use) => use(new BrowserWindowsPage(page)),
  alertsPage: async ({ page }, use) => use(new AlertsPage(page)),
  framesPage: async ({ page }, use) => use(new FramesPage(page)),
  modalDialogsPage: async ({ page }, use) => use(new ModalDialogsPage(page)),
  widgetsPage: async ({ page }, use) => use(new WidgetsPage(page)),
  interactionsPage: async ({ page }, use) => use(new InteractionsPage(page)),
  bookStorePage: async ({ page }, use) => use(new BookStorePage(page)),
});

const nonEssentialDomains = new Set([
  'googletagmanager.com',
  'googletagservices.com',
  'doubleclick.net',
  'google-analytics.com',
  'criteo.net',
  'openxcdn.net',
  'delivrfy.cloud',
  'crwdcntrl.net',
  'creativecdn.com',
]);

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) => {
    const hostname = new URL(route.request().url()).hostname;
    const isNonEssential = [...nonEssentialDomains].some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
    return isNonEssential ? route.abort() : route.continue();
  });
});

export { expect } from '@playwright/test';
