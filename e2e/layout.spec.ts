import { expect, test } from '@playwright/test';
import { OwnerWithInventory } from './helpers';

const TABS = ['dashboard', 'activity', 'inventory', 'locations', 'orders', 'customers', 'deliveries', 'suppliers', 'inventories', 'team', 'billing', 'invoices', 'settings'];

test('every tab fills a wide screen with the same padding', async ({ page }) => {
  await page.setViewportSize({ width: 2200, height: 1000 });
  await OwnerWithInventory(page, { type: /Retail/, name: 'Wide Goods' });
  for (const tab of TABS) {
    await page.goto(`/${tab}`);
    const body = page.locator('.page');
    await expect(body).toBeVisible();
    const right = await body.evaluate((el) => ({ gap: document.documentElement.clientWidth - el.getBoundingClientRect().right, padding: getComputedStyle(el).paddingRight }));
    expect(right, tab).toEqual({ gap: 0, padding: '24px' });
  }
});

test('activity history and the product table stay one screen tall: their rows scroll, not the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 640 });
  await page.goto('/login');
  await page.getByRole('button', { name: 'Try demo' }).click();
  await expect(page).not.toHaveURL(/\/login/);
  await page.goto('/activity');
  const entries = page.getByRole('region', { name: 'Activity entries' });
  await expect(entries.getByRole('listitem').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight)).toBe(0);
  expect(await entries.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect(page.getByRole('button', { name: 'Next page' })).toBeInViewport();

  // Products: the overview and the table are tabs, and the table scrolls inside itself under its column names.
  await page.goto('/inventory');
  await expect(page.getByText('Stock value').first()).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
  await page.getByRole('radio', { name: /table$/ }).click();
  const rows = page.getByRole('region', { name: 'Items' });
  await expect(rows.getByRole('row').nth(5)).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight)).toBe(0);
  expect(await rows.evaluate((el) => (el.scrollTo(0, el.scrollHeight), el.scrollTop > 0))).toBe(true);
  await expect(page.getByRole('columnheader', { name: 'On hand' })).toBeInViewport();
  await page.reload();
  await expect(page.getByRole('table')).toBeVisible();
});

test('the team page stays one screen tall: its panels scroll, not the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 640 });
  await OwnerWithInventory(page, { type: /Retail/, name: 'Busy Goods' });
  await page.goto('/team');
  for (let i = 1; i <= 8; i++) {
    await page.getByRole('button', { name: 'Create invite link' }).click();
    await expect(page.getByRole('button', { name: 'Revoke' })).toHaveCount(i);
  }
  const overflow = () => page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight);
  expect(await overflow()).toBe(0);
  await page.getByRole('radio', { name: 'What each role sees' }).click();
  await expect(page.getByText('Deliveries · Products', { exact: false }).first()).toBeVisible();
  expect(await overflow()).toBe(0);
});
