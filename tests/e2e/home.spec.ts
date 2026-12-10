import { test, expect } from '@playwright/test';


test('a visitor can reach the inquiry form from the homepage', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'ABC Group', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Schedule a Consultation' }).click();

  await expect(page).toHaveURL('/contact');
  await expect(page.getByRole('heading', { name: 'Get in Touch with us' }).first()).toBeVisible();
  await expect(page.getByPlaceholder('your@email.com')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit', exact: true })).toBeVisible();
});
