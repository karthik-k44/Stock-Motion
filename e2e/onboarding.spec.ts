import { expect, test } from '@playwright/test';
import { CreateInventories, SignUp, StartTrial } from './helpers';

test.describe('a new owner getting started', () => {
  test('chooses a plan, takes the free trial, and sets up its inventories', async ({ page }) => {
    await SignUp(page);
    await expect(page.getByRole('heading', { name: 'Choose your plan' })).toBeVisible();
    await StartTrial(page, { plan: 'Pro', inventories: 2 });

    await CreateInventories(page, [
      { type: /Retail/, name: 'Harbour Goods' },
      { type: /Café/, name: 'Harbour Café' },
    ]);
    await expect(page.getByText('Your 2 inventories are ready')).toBeVisible();
    await expect(page.getByText(/sample data/i)).toHaveCount(0);

    await page.goto('/inventory?view=table');
    await expect(page.getByText(/ELC-\d+/)).toHaveCount(0);
  });

  test('pays, then can set up one of several inventories now and the rest later', async ({ page }) => {
    await SignUp(page);
    // Setup waits until a plan is chosen.
    await page.goto('/onboarding');
    await expect(page).toHaveURL(/\/plans$/);
    await StartTrial(page, { plan: 'Pro', inventories: 5 });

    // The end-to-end server takes no payments, so the browser is given the answers of one that does.
    await page.route('**/api/billing', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, json: { ...(await response.json()), checkout: 'MANUAL' } });
    });
    await page.route('**/api/billing/checkout', async (route) => {
      const billing = await page.request.get('/api/billing', { headers: { authorization: route.request().headers().authorization ?? '' } });
      await route.fulfill({ json: { provider: 'MANUAL', billing: await billing.json() } });
    });
    await page.goto('/checkout?plan=PRO&interval=MONTHLY&quantity=5');
    await page.getByLabel('Mobile number').fill('9876543210');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Activate Pro' }).click();

    await expect(page.getByRole('heading', { name: 'Payment received' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Set up your inventories' })).toHaveAttribute('href', '/onboarding');

    // Setting up can wait: the dashboard opens without an inventory and leads back here.
    await page.getByRole('link', { name: 'Go to dashboard' }).click();
    await expect(page.getByRole('heading', { name: 'No inventories yet' })).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.getByRole('link', { name: 'Set up an inventory' }).click();

    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Choose at least one kind of business')).toBeVisible();
    await page.getByRole('button', { name: /One more .*retail/i }).click();
    await expect(page.getByText('1 of 5 chosen. You can set up the other 4 later.')).toBeVisible();
    await page.getByRole('button', { name: /One fewer .*retail/i }).click();
    await CreateInventories(page, [{ type: /Retail/, name: 'First Shop' }]);

    await page.goto('/inventories');
    await expect(page.getByText(/Your plan covers 4 more/)).toBeVisible();
    await page.getByRole('link', { name: /Add an inventory/ }).click();
    await CreateInventories(page, [{ type: /Café/, name: 'Second Café' }]);
    await page.goto('/inventories');
    await expect(page.getByText(/Your plan covers 3 more/)).toBeVisible();
  });
});

test.describe('the shared demo account', () => {
  test('is one click from the sign-in page, full of sample data', async ({ page }) => {
    await page.goto('/login');
    const note = page.getByRole('complementary', { name: /Just looking\?/ });
    await expect(note.getByText('sampledata@gmail.com')).toBeVisible();
    await expect(note.getByText('sampledata123')).toBeVisible();

    await note.getByRole('button', { name: 'Try demo' }).click();
    await expect(page).not.toHaveURL(/\/login/);
    await page.goto('/inventory?view=table');
    await expect(page.getByText(/^[A-Z]{3}-\d{3,4}$/).first()).toBeVisible();
  });

  test('signs in with the credentials typed in, too', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill('sampledata@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('sampledata123');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
  });
});
