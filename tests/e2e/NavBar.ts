import { expect, type Locator, type Page } from '@playwright/test';
import { MENUS, type MenuName, type NavTarget } from '../../data/site';
import { escapeRegex, exactly } from '../../utils/helpers';
import { LAYOUT } from '../selectors';

/**
 * Page object for the site header / navigation. It appears on every page, so
 * it is a component rather than a page: use it through the `nav` fixture.
 *
 *   test('...', async ({ nav }) => {
 *     await nav.clickMenuItem('Services', { label: 'Plastic', path: '...', counted: true });
 *   });
 *
 * Why `.first()` on links: the markup contains a desktop menu AND a mobile
 * menu with the same link texts. `getByRole` skips elements hidden with
 * display:none, so only the set that is currently shown is searched, and
 * `.first()` just guards against a duplicate within that set.
 */
export class NavBar {
  readonly root: Locator;
  readonly logo: Locator;
  readonly bookAppointment: Locator;
  readonly mobileToggle: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator(LAYOUT.header).first();
    this.logo = this.root.getByRole('link', { name: /logo/i }).first();

    // Header says "Book an appointment" (desktop) / "Book Appointment" (mobile).
    const bookName = /book(ing)?\s+(an\s+)?appointment/i;
    this.bookAppointment = this.root
      .getByRole('button', { name: bookName })
      .or(this.root.getByRole('link', { name: bookName }))
      .first();

    // The hamburger. If it is icon-only with no aria-label this will not match;
    // adding aria-label="Open menu" to the button fixes the test AND the
    // accessibility problem.
    this.mobileToggle = this.root
      .getByRole('button', { name: /menu|navigation|toggle|hamburger/i })
      .first();
  }

  // ------------------------------------------------------------- locators ---

  /** A link in the header by its visible text (string = whole text, case-insensitive). */
  link(name: string | RegExp): Locator {
    return this.root
      .getByRole('link', { name: typeof name === 'string' ? exactly(name) : name })
      .first();
  }

  /** A dropdown entry. Handles category links that carry a count, e.g. "Oil (1)". */
  menuItem(target: NavTarget): Locator {
    const name = target.counted
      ? new RegExp(`^\\s*${escapeRegex(target.label)}(\\s*\\(\\d+\\))?\\s*$`, 'i')
      : exactly(target.label);
    return this.link(name);
  }

  // -------------------------------------------------------------- actions ---

  /** Click a top-level header link ("Blog", "Contact us", ...). */
  async goTo(label: string): Promise<void> {
    await this.link(label).click();
  }

  /**
   * Open a dropdown. Hover first (the usual desktop pattern); if the menu does
   * not open, fall back to keyboard focus, which opens CSS focus-within menus.
   */
  async openMenu(menu: MenuName): Promise<void> {
    const trigger = this.link(menu);
    const firstItem = this.menuItem(MENUS[menu].items[0]);

    await trigger.hover();
    await firstItem.waitFor({ state: 'visible', timeout: 1500 }).catch(async () => {
      await trigger.focus();
    });
    await expect(firstItem, `"${menu}" menu should open`).toBeVisible();