import { defineConfig, devices } from '@playwright/test';
import {
  getBooleanProperty,
  getNumberProperty,
  getRequiredProperty,
  readProperties,
} from './Utils/propertiesReader';

const environment = process.env.TEST_ENV ?? 'demoqa';
if (!/^[a-zA-Z0-9_-]+$/.test(environment)) {
  throw new Error('TEST_ENV may contain only letters, numbers, "_" and "-".');
}

const properties = readProperties(`config/environments/${environment}.properties`);
const browserDevices = {
  chromium: 'Desktop Chrome',
  firefox: 'Desktop Firefox',
  webkit: 'Desktop Safari',
} as const;
type BrowserName = keyof typeof browserDevices;

function getChoice<T extends string>(
  key: string,
  defaultValue: T,
  choices: readonly T[],
): T {
  const value = properties.get(key) ?? defaultValue;
  if (!choices.includes(value as T)) {
    throw new Error(
      `Invalid property "${key}": "${value}". Allowed values: ${choices.join(', ')}.`,
    );
  }
  return value as T;
}

const browserNames = (
  process.env.BROWSERS ??
  properties.get('browsers') ??
  'chromium'
)
  .split(',')
  .map((browser) => browser.trim())
  .filter(Boolean);

if (browserNames.length === 0) {
  throw new Error('Configure at least one browser in the properties file.');
}

function parseBrowserName(browser: string): BrowserName {
  if (!Object.hasOwn(browserDevices, browser)) {
    throw new Error(
      `Unsupported browser "${browser}". Supported browsers: ${Object.keys(browserDevices).join(', ')}.`,
    );
  }
  return browser as BrowserName;
}

const selectedBrowsers = browserNames.map(parseBrowserName);
if (new Set(selectedBrowsers).size !== selectedBrowsers.length) {
  throw new Error('Browser project names must be unique.');
}

const browserProjects = selectedBrowsers.map((name) => ({
  name,
  use: { ...devices[browserDevices[name]] },
}));

const reporter = getChoice('reporter', 'html', [
  'html',
  'list',
  'dot',
  'line',
] as const);
const screenshot = getChoice('screenshot', 'only-on-failure', [
  'off',
  'on',
  'only-on-failure',
] as const);
const video = getChoice('video', 'retain-on-failure', [
  'off',
  'on',
  'retain-on-failure',
  'on-first-retry',
] as const);
const trace = getChoice('trace', 'on-first-retry', [
  'off',
  'on',
  'retain-on-failure',
  'on-first-retry',
] as const);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI
    ? Math.max(2, getNumberProperty(properties, 'retries', 0))
    : getNumberProperty(properties, 'retries', 0),
  workers: process.env.CI
    ? 1
    : getNumberProperty(properties, 'workers', 4, 1),
  timeout: getNumberProperty(properties, 'testTimeout', 30_000, 1),
  expect: {
    timeout: getNumberProperty(properties, 'expectTimeout', 5_000, 1),
  },
  reporter: [
    ...(process.env.CI ? [['github'] as const] : []),
    [reporter, { open: 'never' }],
    [
      './Utils/dashboardReporter.ts',
      { outputFile: 'playwright-report/dashboard.html' },
    ],
  ],
  outputDir: 'test-results',
  use: {
    baseURL: getRequiredProperty(
      properties,
      'baseURL',
      process.env.BASE_URL,
    ),
    headless: getBooleanProperty(properties, 'headless', true),
    actionTimeout: getNumberProperty(properties, 'actionTimeout', 10_000, 1),
    navigationTimeout: getNumberProperty(
      properties,
      'navigationTimeout',
      30_000,
      1,
    ),
    screenshot,
    video,
    trace,
  },
  projects: browserProjects,
});
