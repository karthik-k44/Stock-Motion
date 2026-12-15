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
