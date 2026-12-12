import { expect, test } from './support/fixtures';
import { contactForm } from './support/contact';
import { expectHeading, mainPages, openPage, serviceCategories, siteLayout } from './support/site';

test('visitor goes back from Contact to Services, forward, then chooses a category', async ({ page }) => {
  const services = mainPages[1];
  const category = serviceCategories[0];
  await openPage(page, services.path);
  const quote = siteLayout(page).footer.getByRole('link', { name: 'Request a Quote', exact: true });

  await quote.click();
  await expect(page).toHaveURL('/contact');
  await contactForm(page).expectReady();

  await page.goBack({ waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(services.path);
  await expectHeading(page, services.heading);
  await expect(quote).toBeVisible();

  await page.goForward({ waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL('/contact');
  await contactForm(page).expectReady();

  await page.goBack({ waitUntil: 'domcontentloaded' });
  await page.locator(`section a[href$="${category.path}"]`).click();
  await expect(page).toHaveURL(category.path);
  await expectHeading(page, category.heading);
});
