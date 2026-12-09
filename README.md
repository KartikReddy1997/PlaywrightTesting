# PlaywrightTesting

Playwright Test framework using page objects, fixtures, CSV test data, and
environment-specific `.properties` configuration.

## Requirements

- Node.js supported by the installed Playwright version
- Project dependencies installed with `npm ci`
- Browser binaries installed with `npx playwright install chromium`

## Run tests

```powershell
npm test
npm run test:chromium
npm run test:headed
npm run test:ui
npm run test:elements
npm run test:report
```

Each test run creates the standard Playwright report at
`playwright-report/index.html` and the consolidated dashboard at
`playwright-report/dashboard.html`. Open `dashboard.html` in a browser to
search and filter results by status or project, inspect retries and durations,
and expand failures for error details.

## DemoQA coverage

The public-site suite is organized by feature group under `tests/`:

- **Elements:** text box, check box, radio button, web tables, buttons, links,
  broken links/images, upload/download, and dynamic properties.
- **Forms:** practice form fields, option selection, file upload, submission
  confirmation, and required-field validation.
- **Alerts, Frame & Windows:** popup tabs, JavaScript alerts/confirm/prompt,
  nested frames, and small/large modal dialogs.
- **Widgets:** accordion, autocomplete, date picker, slider, progress bar, tabs,
  tooltips, hover menu, and native/custom select controls.
- **Interactions:** sortable/selectable lists, constrained resizing, droppable,
  and draggable elements.
- **Book Store:** public catalog search/book details and unauthenticated login
  validation. Tests do not assume or create user accounts.

Run the complete suite with `npm test`; run a feature area with, for example,
`npx playwright test tests/widgets`. Tests use the seeded public DemoQA catalog
and generated in-memory upload data; no real user data or account credentials
are required. Since DemoQA is a live external site, availability and its
seeded catalog can affect execution. Local runs default to two workers; CI uses
one worker. The shared test fixture blocks known ad and analytics hosts to
reduce third-party traffic and layout shifts.

The default test environment is `demoqa`, loaded from
`config/environments/demoqa.properties`.

```powershell
$env:TEST_ENV = "demoqa"
$env:BASE_URL = "https://demoqa.com"
$env:BROWSERS = "chromium"
npm test
```

Environment variables `BASE_URL` and `BROWSERS` override the corresponding
properties. Add another environment by creating a matching properties file,
for example `config/environments/staging.properties`, then run with
`TEST_ENV=staging`.

## Configuration properties

The properties file controls the base URL, browser projects, timeouts, worker
count, retry count, and headless mode. Boolean values must be `true` or
`false`; numeric values must be non-negative integers.

Supported browser names are `chromium`, `firefox`, and `webkit`. They can be
combined with commas. Only browsers listed in the configuration are run.

## CSV test data

CSV files live in `test-data/`. The first line is the header row. Fields may be
quoted to include commas, quotes, or line breaks. Each data row must contain the
same number of fields as the header. See `test-data/text-box.csv`.

Load a CSV file with the shared reader:

```ts
import { readCsv } from '../Utils/csvReader';

const users = readCsv<{ email: string; name: string }>(
  'test-data/users.csv',
);
```

## Framework layout

```text
config/environments/  Environment-specific properties
fixtures/             Shared Playwright fixtures
Pages/                Shared page-object base class and feature folders
Pages/elements/        DemoQA Elements page objects
Pages/forms/           Forms page objects
Pages/alerts/          Alerts, frames, windows, and dialogs page objects
Pages/widgets/         Widget page objects
Pages/interactions/    Interaction page objects
Pages/book-store/      Public bookstore page object
test-data/            CSV test data
tests/                Feature-group Playwright specs
Utils/                Reusable UI actions, CSV, properties, and reporting helpers
```

Add a page object for each application area, expose it through
`fixtures/testFixtures.ts`, and keep spec files focused on test intent and
assertions.
