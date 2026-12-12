import { expect, test } from './support/fixtures';
import { expectHeading, mainPages, openPage, policyPages, serviceCategories, siteLayout } from './support/site';

for (const { path, heading } of [...mainPages, ...serviceCategories, ...policyPages]) {
  test(`${path} loads with its page heading, navbar, and footer`, async ({ page }) => {
    await openPage(page, path);
    await expectHeading(page, heading);

    const { navbar, footer } = siteLayout(page);
    await expect(navbar).toBeVisible();
    await expect(footer.getByRole('heading', { name: 'Quick Links', exact: true })).toBeVisible();
    await expect(footer.getByRole('link', { name: 'Request a Quote', exact: true })).toBeVisible();
  });
}
