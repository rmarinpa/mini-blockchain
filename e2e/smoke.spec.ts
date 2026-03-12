import { test, expect } from '@playwright/test';

test.describe('Smoke Tests', () => {
  test('Chain page loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('nav')).toBeVisible();
    await expect(page.getByText('Blockchain')).toBeVisible();
    await expect(page.getByText('Genesis')).toBeVisible();
  });

  test('Mine page loads', async ({ page }) => {
    await page.goto('/mine');
    await expect(page.getByText('Mine Block')).toBeVisible();
  });

  test('Wallets page loads', async ({ page }) => {
    await page.goto('/wallets');
    await expect(page.getByText('Wallets')).toBeVisible();
    await expect(page.getByText('Create Wallet')).toBeVisible();
  });

  test('Transactions page loads', async ({ page }) => {
    await page.goto('/transactions');
    await expect(page.getByText('Send Transaction')).toBeVisible();
    await expect(page.getByText('Mempool')).toBeVisible();
  });

  test('Navigation works', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Mine' }).click();
    await expect(page).toHaveURL('/mine');
    await page.getByRole('link', { name: 'Wallets' }).click();
    await expect(page).toHaveURL('/wallets');
    await page.getByRole('link', { name: 'Transactions' }).click();
    await expect(page).toHaveURL('/transactions');
    await page.getByRole('link', { name: 'Chain' }).click();
    await expect(page).toHaveURL('/');
  });
});
