import { expect, test } from '@playwright/test';

// Full login/notes/logout coverage needs a live back-template-fastapi with a pre-verified
// test user seeded (email verification is a real link in dev, not capturable here).
// Set E2E_TEST_EMAIL/E2E_TEST_PASSWORD in CI once that's wired up; these tests otherwise skip.
const hasBackend = !!process.env.E2E_TEST_EMAIL;

test('shows a validation error for an invalid email', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByLabel('Password').fill('whatever');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
});

test('shows an error toast on a failed login', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('nobody@example.com');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.locator('[data-sonner-toast]').first()).toBeVisible();
});

test('registers a new account against the live backend', async ({ page }) => {
  test.skip(!hasBackend, 'requires a live back-template-fastapi');

  await page.goto('/register');
  await page.getByLabel('Email').fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel('Password').fill('a-strong-password');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('Account created. Check your email to verify it.')).toBeVisible();
});

test('logs in with a seeded user, sees the notes area, and logs out', async ({ page }) => {
  test.skip(!hasBackend, 'requires a live back-template-fastapi with a seeded verified user');

  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.E2E_TEST_EMAIL!);
  await page.getByLabel('Password').fill(process.env.E2E_TEST_PASSWORD!);
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('link', { name: 'Account' })).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
});
