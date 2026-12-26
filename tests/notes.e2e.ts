import { expect, test } from '@playwright/test';

// Reference CRUD example — requires a live back-template-fastapi with a seeded verified user.
// See auth.e2e.ts for the same E2E_TEST_EMAIL/E2E_TEST_PASSWORD gate.
const hasBackend = !!process.env.E2E_TEST_EMAIL;

test.skip(!hasBackend, 'requires a live back-template-fastapi with a seeded verified user');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.E2E_TEST_EMAIL!);
  await page.getByLabel('Password').fill(process.env.E2E_TEST_PASSWORD!);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL('/');
});

test('creates, edits and deletes a note', async ({ page }) => {
  const title = `E2E note ${Date.now()}`;

  await page.goto('/notes');
  await page.getByRole('button', { name: 'New note' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Content').fill('Created by Playwright');
  await page.getByRole('button', { name: 'Save' }).last().click();
  await expect(page.getByText(title)).toBeVisible();

  await page
    .getByRole('row', { name: new RegExp(title) })
    .getByRole('button', { name: 'Edit note' })
    .click();
  await page.getByLabel('Title').fill(`${title} (edited)`);
  await page.getByRole('button', { name: 'Save' }).last().click();
  await expect(page.getByText(`${title} (edited)`)).toBeVisible();

  await page
    .getByRole('row', { name: new RegExp(`${title} \\(edited\\)`) })
    .getByRole('button', { name: 'Delete' })
    .click();
  await page.getByRole('button', { name: 'Delete' }).last().click();
  await expect(page.getByText(`${title} (edited)`)).toHaveCount(0);
});
