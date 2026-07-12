import { test, expect, chromium, type Page } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs/promises';

const fixture = path.resolve('e2e/fixtures/private-kb.md');

async function importKnowledgeBase(page: Page) {
  await page.locator('input[type=file][accept*=".md"]').first().setInputFiles(fixture);
  await expect(page.getByText(/URI HQ knowledge base recognized/i)).toBeVisible();
  await page.getByRole('button', { name: /Import accepted records/i }).click();
  await expect(page.getByRole('status')).toContainText(/Imported|already imported/i);
}

test('all release routes open and survive refresh', async ({ page }) => {
  const routes = [
    ['/#/', 'Dashboard'],
    ['/#/courses', 'Courses'],
    ['/#/assignments', 'Assignments'],
    ['/#/calendar', 'Calendar'],
    ['/#/search', 'Search'],
    ['/#/files', 'Files'],
    ['/#/settings', 'Settings'],
  ] as const;
  for (const [route, heading] of routes) {
    await page.goto(route);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  }
});

test('private import creates required COM 100 states and persists after refresh', async ({ page }) => {
  await page.goto('/#/');
  await importKnowledgeBase(page);
  const summary = page.getByRole('heading', { name: 'COM 100 summary' }).locator('..');
  await expect(summary).toContainText('in progress');
  await expect(summary).toContainText(/Midterm/i);
  await expect(summary).toContainText(/completed/i);
  await expect(summary).toContainText(/Chapter 9 SmartBook/i);
  await expect(summary).toContainText(/Chapter 11 SmartBook/i);
  await expect(summary).toContainText(/Audience Analysis/i);
  await expect(summary).toContainText(/unconfirmed/i);
  await page.reload();
  await expect(page.getByText('Import history')).toBeVisible();
});

test('COM 100 workspace opens with eight tabs and approved rule', async ({ page }) => {
  await page.goto('/#/');
  await importKnowledgeBase(page);
  await page.goto('/#/courses/com-100');
  for (const tab of ['Overview','Assignments','Chapters','SmartBook','Group Project','Announcements','Files','Missing Information']) {
    await expect(page.getByRole('button', { name: tab, exact: true })).toBeVisible();
  }
  await expect(page.getByText(/at least three people/i)).toBeVisible();
});

test('theme and private data survive a browser restart using one persistent profile', async () => {
  const profile = path.resolve('test-results/persistent-profile');
  await fs.rm(profile, { recursive: true, force: true });
  let context = await chromium.launchPersistentContext(profile, { headless: true });
  let page = context.pages()[0] ?? await context.newPage();
  await page.goto('http://127.0.0.1:4173/#/');
  await importKnowledgeBase(page);
  await page.goto('http://127.0.0.1:4173/#/settings');
  await page.getByLabel('Theme').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await context.close();

  context = await chromium.launchPersistentContext(profile, { headless: true });
  page = context.pages()[0] ?? await context.newPage();
  await page.goto('http://127.0.0.1:4173/#/');
  await expect(page.getByText('Import history')).toBeVisible();
  await page.goto('http://127.0.0.1:4173/#/settings');
  await expect(page.getByLabel('Theme')).toHaveValue('dark');
  await context.close();
});

test('responsive navigation matches desktop and mobile expectations', async ({ page }, testInfo) => {
  await page.goto('/#/');
  if (testInfo.project.name.startsWith('mobile')) {
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeHidden();
  } else {
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  }
});
