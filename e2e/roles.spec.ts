import { expect, test } from '@playwright/test';
import { OwnerWithInventory, PASSWORD, SignUp, UniqueEmail } from './helpers';

test('an invited picker sees only their tabs and cannot add an inventory', async ({ page, browser }) => {
  await OwnerWithInventory(page, { type: /Retail/, name: 'Harbour Goods' });
  await page.goto('/team');
  await page.getByRole('button', { name: 'Create invite link' }).click();
  const link = await page.getByLabel('Invite link').inputValue();

  const context = await browser.newContext();
  const staff = await context.newPage();
  await staff.goto(link);
  await staff.getByLabel('Your name').fill('Priya Picker');
  await staff.getByLabel('Email address').fill(UniqueEmail());
  await staff.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await staff.getByRole('button', { name: /Create account/ }).click();

  await expect(staff).toHaveURL(/\/orders$/);
  const menu = staff.getByRole('navigation', { name: 'Main' });
  await expect(menu.locator('.nav-scroll a')).toHaveText([/orders/i, /products/i, /locations/i, 'Your inventories']);
  // Only the live world uses the motion control.
  await expect(page.getByLabel('Animation preference')).toBeVisible();
  await expect(staff.getByLabel('Animation preference')).toHaveCount(0);

  for (const path of ['/dashboard', '/team', '/billing', '/invoices', '/settings', '/world', '/onboarding', '/plans']) {
    await staff.goto(path);
    await expect(staff).toHaveURL(/\/orders$/);
  }

  await staff.goto('/inventories');
  await expect(staff.getByRole('heading', { name: 'Harbour Goods' })).toBeVisible();
  await expect(staff.getByRole('link', { name: /Add an inventory/ })).toHaveCount(0);
  await expect(staff.getByRole('button', { name: /Rename|Delete/ })).toHaveCount(0);

  await page.goto('/inventories');
  await expect(page.getByRole('link', { name: /Add an inventory/ })).toBeVisible();
  await context.close();
});

test('someone signing up directly can join a team without choosing a plan', async ({ page, browser }) => {
  await OwnerWithInventory(page, { type: /Café/, name: 'Harbour Café' });
  await page.goto('/team');
  await page.getByRole('button', { name: 'Create invite link' }).click();
  const link = await page.getByLabel('Invite link').inputValue();

  const context = await browser.newContext();
  const staff = await context.newPage();
  await staff.goto('/signup');
  await staff.getByRole('radio', { name: /joining a team/ }).click();
  await staff.getByRole('button', { name: 'Join the team' }).click();
  await expect(staff.getByText('Paste the whole invite link you were sent')).toBeVisible();
  await staff.getByLabel('Invite link').fill(link);
  await staff.getByRole('button', { name: 'Join the team' }).click();
  await expect(staff.getByRole('heading', { name: 'Join Harbour Café' })).toBeVisible();
  await context.close();

  // Signed up as an owner by mistake: the plans page leads to the same place.
  const late = await browser.newContext();
  const other = await late.newPage();
  await SignUp(other);
  await other.getByRole('link', { name: 'Joining a team instead?' }).click();
  await other.getByLabel('Invite link').fill(link);
  await other.getByRole('button', { name: 'Join the team' }).click();
  await other.getByRole('button', { name: /^Join as/ }).click();
  await expect(other).toHaveURL(/\/orders$/);
  await other.goto('/plans');
  await expect(other).toHaveURL(/\/orders$/);
  await late.close();
});

test('changing a role asks first, and cancelling keeps the old one', async ({ page, browser }) => {
  await OwnerWithInventory(page, { type: /Retail/, name: 'Role Goods' });
  await page.goto('/team');
  await page.getByRole('button', { name: 'Create invite link' }).click();
  const link = await page.getByLabel('Invite link').inputValue();
  const context = await browser.newContext();
  const staff = await context.newPage();
  await staff.goto(link);
  await staff.getByLabel('Your name').fill('Priya Picker');
  await staff.getByLabel('Email address').fill(UniqueEmail());
  await staff.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await staff.getByRole('button', { name: /Create account/ }).click();
  await expect(staff).toHaveURL(/\/orders$/);

  await expect(page.getByRole('button', { name: /^Remove / })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Remove Priya Picker' })).toBeVisible();
  const role = page.getByLabel('Role of Priya Picker');
  const choosePacker = async () => {
    await role.click();
    await page.getByRole('option', { name: 'Packer' }).click();
    await expect(page.getByText('Currently Priya Picker is Picker. Are you sure you want to change Priya Picker to Packer?')).toBeVisible();
  };
  await choosePacker();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(role).toContainText('Picker');

  await choosePacker();
  await page.getByRole('button', { name: 'Change role' }).click();
  await expect(role).toContainText('Packer');
  // Their open browser follows the new role without a reload.
  await expect(staff.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Locations' })).toHaveCount(0);
  await context.close();
});
