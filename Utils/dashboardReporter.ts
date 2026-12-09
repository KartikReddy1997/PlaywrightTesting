import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import type {
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

type DashboardStatus =
  | 'passed'
  | 'failed'
  | 'flaky'
  | 'skipped'
  | 'expected-failure'
  | 'not-run';

interface DashboardTest {
  title: string;
  file: string;
  line: number;
  project: string;
  status: DashboardStatus;
  duration: number;
  attempts: TestResult[];
}

interface DashboardReporterOptions {
  outputFile?: string;
}

const statusLabels: Record<DashboardStatus, string> = {
  passed: 'Passed',
  failed: 'Failed',
  flaky: 'Flaky',
  skipped: 'Skipped',
  'expected-failure': 'Expected failure',
  'not-run': 'Not run',
};

function getStatus(test: TestCase): DashboardStatus {
  if (test.results.length === 0) {
    return test.expectedStatus === 'skipped' ? 'skipped' : 'not-run';
  }

  switch (test.outcome()) {
    case 'skipped':
      return 'skipped';
    case 'flaky':
      return 'flaky';
    case 'unexpected':
      return 'failed';
    case 'expected':
      return test.expectedStatus === 'passed' ? 'passed' : 'expected-failure';
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function formatDuration(duration: number): string {
  return duration < 1000
    ? `${duration} ms`
    : `${(duration / 1000).toFixed(1)} s`;
}

function formatTestCount(count: number): string {
  return `${count} ${count === 1 ? 'test' : 'tests'}`;
}

function getErrorDetails(attempts: TestResult[]): string {
  return attempts
    .flatMap((attempt, index) =>
      attempt.errors.map(
        (error) =>
          `Attempt ${index + 1}\n${error.message ?? error.stack ?? 'Test failed'}`,
      ),
    )
    .join('\n\n');
}

function renderRow(test: DashboardTest): string {
  const searchText =
    `${test.title} ${test.file} ${test.project}`.toLowerCase();
  const retryCount = Math.max(0, test.attempts.length - 1);
  const errors = getErrorDetails(test.attempts);
  const attachments = test.attempts.flatMap((attempt) =>
    attempt.attachments.map((attachment) => attachment.name),
  );
  const attemptDetails = test.attempts
    .map(
      (attempt, index) =>
        `<li>Attempt ${index + 1}: ${escapeHtml(attempt.status)} · ${formatDuration(attempt.duration)}</li>`,
    )
    .join('');
  const details =
    errors || attachments.length > 0 || test.attempts.length > 1
      ? `<details>
          <summary>View details</summary>
          ${errors ? `<pre>${escapeHtml(errors)}</pre>` : ''}
          ${attemptDetails ? `<ul>${attemptDetails}</ul>` : ''}
          ${
            attachments.length > 0
              ? `<p class="attachment-list">Attachments: ${attachments.map(escapeHtml).join(', ')}</p>`
              : ''
          }
        </details>`
      : '';

  return `<tr data-status="${test.status}" data-project="${escapeHtml(test.project)}" data-search="${escapeHtml(searchText)}">
    <td><span class="status status-${test.status}">${statusLabels[test.status]}</span></td>
    <td class="test-name">${escapeHtml(test.title)}${details}</td>
    <td>${escapeHtml(test.project)}</td>
    <td class="numeric">${formatDuration(test.duration)}</td>
    <td class="numeric">${retryCount}</td>
    <td class="source">${escapeHtml(test.file)}:${test.line}</td>
  </tr>`;
}

function renderDashboard(tests: DashboardTest[], result: FullResult): string {
  const statuses = Object.keys(statusLabels) as DashboardStatus[];
  const counts = Object.fromEntries(
    statuses.map((status) => [
      status,
      tests.filter((test) => test.status === status).length,
    ]),
  ) as Record<DashboardStatus, number>;
  const total = tests.length;
  const passPercentage = total === 0 ? 0 : (counts.passed / total) * 100;
  const filterStatuses = statuses.filter(
    (status) => status !== 'expected-failure',
  );
  const projects = [...new Set(tests.map((test) => test.project))].sort();
  const summaryCards = [
    { label: 'Total tests', value: total, tone: 'total', detail: 'In this run' },
    { label: 'Passed', value: counts.passed, tone: 'passed', detail: 'Successful tests' },
    {
      label: 'Pass percentage',
      value: `${passPercentage.toFixed(1)}%`,
      tone: 'rate',
      detail: `${counts.passed} of ${total} tests passed`,
    },
    { label: 'Failed', value: counts.failed, tone: 'failed', detail: 'Unexpected failures' },
    { label: 'Flaky', value: counts.flaky, tone: 'flaky', detail: 'Passed after retry' },
    { label: 'Skipped', value: counts.skipped, tone: 'skipped', detail: 'Not executed' },
  ];
  const chartStatuses = statuses;
  const visibleCounts = chartStatuses.reduce(
    (sum, status) => sum + counts[status],
    0,
  );
  let chartOffset = 0;
  const chartColors: Record<DashboardStatus, string> = {
    passed: '#16a36a',
    failed: '#e05260',
    flaky: '#e0a12a',
    skipped: '#8290a6',
    'expected-failure': '#7669d5',
    'not-run': '#526179',
  };
  const donutSegments = chartStatuses
    .filter((status) => counts[status] > 0)
    .map(
      (status) => {
        const start = chartOffset;
        chartOffset += (counts[status] / Math.max(visibleCounts, 1)) * 100;
        return `${chartColors[status]} ${start}% ${chartOffset}%`;
      },
    )
    .join(', ');
  const donutBackground = visibleCounts > 0
    ? `conic-gradient(${donutSegments})`
    : 'conic-gradient(#e7edf6 0% 100%)';
  const legend = chartStatuses
    .filter((status) => counts[status] > 0)
    .map(
      (status) =>
        `<span class="legend-item"><i class="legend-dot segment-${status}"></i>${statusLabels[status]} <strong>${counts[status]}</strong></span>`,
    )
    .join('');
  const slowestTests = [...tests]
    .sort((left, right) => right.duration - left.duration)
    .slice(0, 6);
  const longestDuration = Math.max(...slowestTests.map((test) => test.duration), 1);
  const durationBars = slowestTests
    .map(
      (test) =>
        `<div class="duration-row" title="${escapeHtml(test.title)}: ${formatDuration(test.duration)}">
          <span class="duration-label">${escapeHtml(test.title)}</span>
          <span class="duration-track"><i style="width:${(test.duration / longestDuration) * 100}%"></i></span>
          <strong>${formatDuration(test.duration)}</strong>
        </div>`,
    )
    .join('');
  const projectOptions = projects
    .map(
      (project) =>
        `<option value="${escapeHtml(project)}">${escapeHtml(project)}</option>`,
    )
    .join('');
  const rows = tests
    .sort((left, right) => left.file.localeCompare(right.file) || left.title.localeCompare(right.title))
    .map(renderRow)
    .join('');
  const runStatus = result.status;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Test Results</title>
  <style>
    :root {
      color-scheme: light;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #172033;
      background: #eef3fb;
      font-synthesis: none;
      text-rendering: optimizeLegibility;
    }
    * { box-sizing: border-box; }
    body { margin: 0; min-width: 320px; }
    .topbar { background: linear-gradient(118deg, #162447 0%, #293b78 58%, #5145b8 100%); color: white; padding: 32px max(24px, calc((100% - 1440px) / 2)); box-shadow: 0 8px 24px rgba(31, 47, 105, .22); }
    .topbar-inner { display: flex; justify-content: space-between; align-items: center; gap: 20px; }
    h1 { font-size: clamp(22px, 3vw, 30px); letter-spacing: -.5px; margin: 0; }
    .subtitle { color: #aab6cb; font-size: 13px; margin: 7px 0 0; }
    .run-pill { border: 1px solid rgba(255,255,255,.3); border-radius: 999px; padding: 9px 14px; color: #f4f6ff; background: rgba(255,255,255,.1); white-space: nowrap; font-size: 12px; }
    main { max-width: 1440px; margin: 26px auto 60px; padding: 0 24px; }
    .stats { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 13px; }
    .card, .panel { background: #fff; border: 1px solid #dfe7f3; border-radius: 14px; box-shadow: 0 5px 16px rgba(33, 54, 95, .06); }
    .card { padding: 17px 16px 15px; border-top: 3px solid #9aa9c3; transition: transform .18s ease, box-shadow .18s ease; }
    .card:hover { transform: translateY(-2px); box-shadow: 0 9px 22px rgba(33, 54, 95, .1); }
    .card-total { border-top-color: #5274d8; }
    .card-passed { border-top-color: #16a36a; }
    .card-rate { border: 1px solid #a9e3c3; border-top: 3px solid #12a56a; background: linear-gradient(145deg, #f0fff7, #fff); }
    .card-failed { border-top-color: #e05260; }
    .card-flaky { border-top-color: #e0a12a; }
    .card-skipped { border-top-color: #8290a6; }
    .stat-label { color: #63718a; font-size: 11px; font-weight: 700; letter-spacing: .02em; }
    .stat-value { display: block; font-size: 27px; font-weight: 750; margin-top: 9px; }
    .stat-detail { display: block; color: #8290a3; font-size: 10px; margin-top: 5px; }
    .tone-total { color: #385dc4; }
    .tone-passed, .tone-rate { color: #108052; }
    .tone-failed { color: #c53b4c; }
    .tone-flaky { color: #a96a00; }
    .tone-skipped { color: #64728a; }
    .charts-grid { display: grid; grid-template-columns: minmax(300px, .85fr) minmax(0, 1.4fr); gap: 16px; margin-top: 20px; }
    .charts-grid .panel { margin-top: 0; min-width: 0; }
    .panel { margin-top: 20px; padding: 19px; }
    .panel-heading { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 14px; }
    h2 { font-size: 16px; margin: 0; }
    .muted { color: #8390a3; font-size: 12px; }
    .outcome-content { display: flex; align-items: center; justify-content: center; gap: 24px; min-height: 175px; }
    .donut { display: grid; place-items: center; flex: 0 0 150px; width: 150px; height: 150px; border-radius: 50%; }
    .donut-hole { display: flex; width: 104px; height: 104px; flex-direction: column; align-items: center; justify-content: center; border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 1px #edf1f7; }
    .donut-value { color: #18243a; font-size: 24px; font-weight: 750; line-height: 1.1; }
    .donut-label { margin-top: 4px; color: #8290a3; font-size: 10px; }
    .legend { display: grid; gap: 10px; }
    .legend-item { display: inline-flex; align-items: center; gap: 6px; color: #5e6a7d; font-size: 12px; }
    .legend-item strong { color: #243049; }
    .legend-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; }
    .legend-dot.segment-passed { background: #16a36a; }
    .legend-dot.segment-failed { background: #e05260; }
    .legend-dot.segment-flaky { background: #e0a12a; }
    .legend-dot.segment-skipped { background: #8290a6; }
    .legend-dot.segment-expected-failure { background: #7669d5; }
    .legend-dot.segment-not-run { background: #526179; }
    .duration-chart { display: grid; gap: 12px; padding: 4px 0; }
    .duration-row { display: grid; grid-template-columns: minmax(100px, 1.15fr) minmax(80px, 2fr) 48px; align-items: center; gap: 11px; }
    .duration-label { overflow: hidden; color: #53617a; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
    .duration-track { display: block; height: 10px; overflow: hidden; border-radius: 99px; background: #edf1f8; }
    .duration-track i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #4f82e8, #54b7ce); }
    .duration-row strong { color: #354158; font-size: 10px; font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
    .filters { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0; }
    input, select, button { font: inherit; }
    .filter-input, .filter-select { height: 38px; border: 1px solid #dce3ed; border-radius: 8px; background: #fff; color: #27344b; padding: 0 11px; }
    .filter-input { flex: 1; min-width: 220px; }
    .filter-select { min-width: 150px; }
    .clear-button { height: 38px; border: 1px solid #e0e6f0; border-radius: 8px; background: #f4f6fb; padding: 0 13px; color: #35435d; cursor: pointer; transition: background .15s ease; }
    .clear-button:hover { background: #e9eef8; }
    .table-wrap { overflow-x: auto; }
    table { border-collapse: collapse; width: 100%; text-align: left; }
    th { color: #687791; background: #f6f8fc; font-size: 10px; letter-spacing: .07em; text-transform: uppercase; padding: 13px 10px; border-bottom: 1px solid #e3e9f2; }
    td { padding: 13px 10px; border-bottom: 1px solid #edf1f7; color: #354158; font-size: 13px; vertical-align: top; }
    tbody tr:hover { background: #f5f8ff; }
    tbody tr[hidden] { display: none; }
    .status { display: inline-flex; border-radius: 999px; padding: 5px 9px; font-weight: 650; font-size: 11px; white-space: nowrap; }
    .status-passed { background: #e6f7ef; color: #147247; }
    .status-failed { background: #fff0f1; color: #b62d3d; }
    .status-flaky { background: #fff5df; color: #946000; }
    .status-skipped, .status-not-run { background: #eef1f5; color: #667287; }
    .status-expected-failure { background: #edf0ff; color: #4a59a7; }
    .test-name { min-width: 230px; color: #202c42; font-weight: 600; }
    .numeric { white-space: nowrap; font-variant-numeric: tabular-nums; }
    .source { color: #657187; font-size: 11px; white-space: nowrap; }
    details { margin-top: 7px; color: #69758a; font-size: 11px; font-weight: 400; }
    summary { cursor: pointer; width: fit-content; }
    pre { max-width: 720px; white-space: pre-wrap; overflow-wrap: anywhere; padding: 12px; border-radius: 7px; background: #f6f7fa; color: #8d2934; font: 11px/1.5 ui-monospace, SFMono-Regular, Consolas, monospace; }
    details ul { padding-left: 18px; line-height: 1.7; }
    .attachment-list { font-weight: 400; }
    .empty { color: #7c8799; padding: 26px; text-align: center; }
    footer { margin-top: 14px; color: #8994a6; font-size: 11px; text-align: right; }
    @media (max-width: 960px) {
      .stats { grid-template-columns: repeat(3, 1fr); }
      .charts-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 560px) {
      .topbar-inner { align-items: flex-start; flex-direction: column; }
      main { margin-top: 16px; padding: 0 12px; }
      .stats { grid-template-columns: repeat(2, 1fr); gap: 9px; }
      .card { padding: 13px; }
      .stat-value { font-size: 23px; }
      .panel { padding: 14px; }
      .charts-grid { grid-template-columns: 1fr; }
      .outcome-content { gap: 16px; }
      .donut { flex-basis: 124px; width: 124px; height: 124px; }
      .donut-hole { width: 86px; height: 86px; }
      .donut-value { font-size: 21px; }
      .duration-row { grid-template-columns: minmax(80px, 1fr) minmax(55px, 1.4fr) 44px; gap: 8px; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div>
        <h1>Test Results</h1>
        <p class="subtitle">A clear view of test outcomes, pass rate, runtime, and failures</p>
      </div>
      <span class="run-pill">Run ${escapeHtml(runStatus)} · ${new Date().toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC')}</span>
    </div>
  </header>
  <main>
    <section class="stats" aria-label="Test result summary">
      ${summaryCards
        .map(
          ({ label, value, tone, detail }) =>
            `<article class="card card-${tone}"><span class="stat-label">${label}</span><strong class="stat-value tone-${tone}">${value}</strong><span class="stat-detail">${detail}</span></article>`,
        )
        .join('')}
    </section>

    <section class="charts-grid" aria-label="Test charts">
      <article class="panel chart-panel" aria-labelledby="outcome-title">
        <div class="panel-heading">
          <h2 id="outcome-title">Outcome distribution</h2>
          <span class="muted">${formatTestCount(total)}</span>
        </div>
        <div class="outcome-content">
          <div class="donut" role="img" aria-label="${formatTestCount(total)} outcomes, ${passPercentage.toFixed(1)}% passed" style="background:${donutBackground}">
            <div class="donut-hole"><strong class="donut-value">${passPercentage.toFixed(1)}%</strong><span class="donut-label">passed</span></div>
          </div>
          <div class="legend">${legend}</div>
        </div>
        <span class="muted">Total runtime: ${formatDuration(result.duration)}</span>
      </article>
      <article class="panel chart-panel" aria-labelledby="duration-title">
        <div class="panel-heading">
          <h2 id="duration-title">Longest-running tests</h2>
          <span class="muted">Top ${slowestTests.length} by duration</span>
        </div>
        <div class="duration-chart" role="img" aria-label="Longest-running tests by duration">${durationBars || '<p class="empty">No test durations available.</p>'}</div>
      </article>
    </section>

    <section class="panel" aria-labelledby="results-title">
      <div class="panel-heading">
        <h2 id="results-title">Test results</h2>
        <span class="muted" id="visible-count">${formatTestCount(total)}</span>
      </div>
      <div class="filters">
        <input class="filter-input" id="search" type="search" placeholder="Search test, file, or project" aria-label="Search test results">
        <select class="filter-select" id="status-filter" aria-label="Filter by status">
          <option value="">All statuses</option>
          ${filterStatuses.map((status) => `<option value="${status}">${statusLabels[status]}</option>`).join('')}
        </select>
        <select class="filter-select" id="project-filter" aria-label="Filter by project">
          <option value="">All projects</option>
          ${projectOptions}
        </select>
        <button class="clear-button" id="clear-filters" type="button">Clear filters</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Status</th><th>Test</th><th>Project</th><th>Duration</th><th>Retries</th><th>Source</th></tr>
          </thead>
          <tbody id="results-body">${rows}</tbody>
        </table>
        <p class="empty" id="empty-state" hidden>No results match these filters.</p>
      </div>
    </section>
    <footer>Generated by the Playwright dashboard reporter · ${formatTestCount(total)} · ${formatDuration(result.duration)}</footer>
  </main>
  <script>
    const search = document.getElementById('search');
    const statusFilter = document.getElementById('status-filter');
    const projectFilter = document.getElementById('project-filter');
    const rows = Array.from(document.querySelectorAll('#results-body tr'));
    const visibleCount = document.getElementById('visible-count');
    const emptyState = document.getElementById('empty-state');
    function applyFilters() {
      const query = search.value.trim().toLowerCase();
      const status = statusFilter.value;
      const project = projectFilter.value;
      let visible = 0;
      for (const row of rows) {
        const matches = (!query || row.dataset.search.includes(query))
          && (!status || row.dataset.status === status)
          && (!project || row.dataset.project === project);
        row.hidden = !matches;
        if (matches) visible += 1;
      }
      visibleCount.textContent = visible + (visible === 1 ? ' test' : ' tests');
      emptyState.hidden = visible !== 0;
    }
    search.addEventListener('input', applyFilters);
    statusFilter.addEventListener('change', applyFilters);
    projectFilter.addEventListener('change', applyFilters);
    document.getElementById('clear-filters').addEventListener('click', () => {
      search.value = '';
      statusFilter.value = '';
      projectFilter.value = '';
      applyFilters();
    });
  </script>
</body>
</html>`;
}

export default class DashboardReporter implements Reporter {
  private readonly tests = new Map<string, TestCase>();
  private readonly outputFile: string;

  constructor(options: DashboardReporterOptions = {}) {
    this.outputFile = resolve(
      process.cwd(),
      options.outputFile ?? 'playwright-report/dashboard.html',
    );
  }

  onBegin(_config: Parameters<NonNullable<Reporter['onBegin']>>[0], suite: Suite): void {
    for (const test of suite.allTests()) {
      this.tests.set(test.id, test);
    }
  }

  onTestEnd(test: TestCase): void {
    this.tests.set(test.id, test);
  }

  onEnd(result: FullResult): void {
    const rows = [...this.tests.values()].map((test): DashboardTest => ({
      title: test.title,
      file: relative(process.cwd(), test.location.file).replace(/\\/g, '/'),
      line: test.location.line,
      project: test.parent.project()?.name ?? 'Default',
      status: getStatus(test),
      duration: test.results.reduce(
        (totalDuration, attempt) => totalDuration + attempt.duration,
        0,
      ),
      attempts: test.results,
    }));

    mkdirSync(dirname(this.outputFile), { recursive: true });
    writeFileSync(this.outputFile, renderDashboard(rows, result), 'utf8');
  }
}
