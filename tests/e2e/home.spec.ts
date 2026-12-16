import { expect, test } from './support/fixtures';
import { contactForm } from './support/contact';
import { expectHeading, openPage } from './support/site';

test('a visitor can reach the inquiry form from the homepage', async ({ page }) => {
  await openPage(page, '/');
  await expectHeading(page, 'ABC Group');
  await page.getByRole('link', { name: 'Schedule a Consultation', exact: true }).click();

  await expect(page).toHaveURL('/contact');
  await expectHeading(page, 'Get in Touch with us');
  await contactForm(page).expectReady();
});
