import { test as base, expect } from '@playwright/test';
import { BasePage } from '../pages/BasePage';
import { Footer } from '../pages/components/Footer';
import { NavBar } from '../pages/components/NavBar';

/**
 * Import `test` and `expect` from here instead of '@playwright/test' and every
 * spec gets the shared page objects for free:
 *
 *   import { test, expect } from '../../../fixtures/base';
 *   test('...', async ({ app, nav, footer }) => { ... });
 *
 * To add another component later (e.g. a BookingModal), create the class in
 * pages/components/ and register it below.
 */
type Pages = {
  app: BasePage;
  nav: NavBar;
  footer: Footer;
};

export const test = base.extend<Pages>({
  app: async ({ page }, use) => {
    await use(new BasePage(page));
  },
  nav: async ({ page }, use) => {
    await use(new NavBar(page));
  },
  footer: async ({ page }, use) => {
    await use(new Footer(page));
  },
});

export { expect };