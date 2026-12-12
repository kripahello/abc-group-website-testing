import { expect, type Page } from '@playwright/test';

export const mainPages = [
  { path: '/', heading: 'ABC Group', nav: 'Home' },
  { path: '/services', heading: 'From raw materials to finished products - vertically integrated manufacturing.', nav: 'Services', overview: 'All Services Overview' },
  { path: '/about', heading: 'About ABC Group Nepal', nav: 'About Us', overview: 'About ABC Group' },
  { path: '/blog', heading: 'Blog', nav: 'Blog' },
  { path: '/how-it-works', heading: 'How It Works', nav: 'How It Works', overview: 'Overview' },
  { path: '/contact', heading: 'Get in Touch with us', nav: 'Contact Us' },
];

export const serviceCategories = [
  { path: '/services/category/oil', heading: 'Oil Services' },
  { path: '/services/category/packaging', heading: 'Packaging Services' },
  { path: '/services/category/plastic', heading: 'Plastic Services' },
  { path: '/services/category/soaps-and-chemicals', heading: 'Soaps and Chemicals Services' },
];

export const policyPages = [
  { path: '/privacy-policy', heading: 'Privacy Policy' },
  { path: '/terms-of-service', heading: 'Terms of Service' },
  { path: '/cookie-policy', heading: 'Cookie Policy' },
];

export async function openPage(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response?.ok(), `Successful document response for ${path}`).toBe(true);
  await expect(page).toHaveURL(path);
}

export async function expectHeading(page: Page, heading: string) {
  // Contact repeats its heading in the hero and the form section.
  await expect(page.getByRole('heading', { name: heading, exact: true, level: 1 }).first()).toBeVisible();
}

export function siteLayout(page: Page) {
  const mobileMenu = page.locator('#mobileMenuBtn');
  const sidebar = page.locator('#sidebarPanel');
  const navbar = page.locator('nav').filter({ has: mobileMenu });
  const footer = page.getByRole('contentinfo');

  return {
    navbar,
    footer,
    async openNavigation() {
      if (await mobileMenu.isVisible()) {
        await mobileMenu.click();
        await expect(sidebar).toBeInViewport();
        return sidebar;
      }
      return navbar.locator('div[class~="xl:flex"]').filter({ has: page.locator('[data-dropdown-trigger]') });
    },
  };
}
