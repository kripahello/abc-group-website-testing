import { expect, test } from './support/fixtures';
import { expectHeading, mainPages, openPage, policyPages, serviceCategories, siteLayout } from './support/site';

for (const { path, heading, nav, overview } of mainPages) {
  test(`navbar opens ${nav}`, async ({ page }) => {
    await openPage(page, path === '/' ? '/contact' : '/');
    const navigation = await siteLayout(page).openNavigation();
    const link = navigation.getByRole('link', { name: new RegExp(`^${nav}$`, 'i') });
    const opensDropdown = overview && (await link.getAttribute('aria-haspopup')) === 'menu';
    await link.click();
    if (opensDropdown) {
      await navigation.getByRole('link', { name: overview, exact: true }).click();
    }

    await expect(page).toHaveURL(path);
    await expectHeading(page, heading);
  });
}

test('footer links point to the main and policy pages', async ({ page }) => {
  await openPage(page, '/');
  const { footer } = siteLayout(page);

  for (const { path, nav } of mainPages) {
    const label = path === '/contact' ? 'Contact' : nav;
    const link = footer.getByRole('link', { name: new RegExp(`^${label}$`, 'i') });
    await expect(link).toBeVisible();
    expect(new URL((await link.getAttribute('href')) ?? '', page.url()).href).toBe(new URL(path, page.url()).href);
  }

  for (const { path, heading } of policyPages) {
    const link = footer.getByRole('link', { name: heading, exact: true });
    await expect(link).toBeVisible();
    expect(new URL((await link.getAttribute('href')) ?? '', page.url()).href).toBe(new URL(path, page.url()).href);
  }
});

test('footer quote link opens the inquiry form', async ({ page }) => {
  await openPage(page, '/services');
  await siteLayout(page).footer.getByRole('link', { name: 'Request a Quote', exact: true }).click();
  await expect(page).toHaveURL('/contact');
  await expectHeading(page, 'Get in Touch with us');
});

for (const { path, heading } of serviceCategories) {
  test(`Services links to ${heading}`, async ({ page }) => {
    await openPage(page, '/services');
    const category = page.locator(`section a[href$="${path}"]`);
    await category.click();

    await expect(page).toHaveURL(path);
    await expectHeading(page, heading);
  });
}
