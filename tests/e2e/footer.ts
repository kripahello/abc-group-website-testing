import { type Locator, type Page } from '@playwright/test';
import { exactly } from '../../utils/helpers';
import { LAYOUT } from '../selectors';

/**
 * Page object for the site footer. Use it through the `footer` fixture.
 *
 *   test('...', async ({ footer }) => {
 *     await footer.quickLink('Blog').click();
 *   });
 */
export class Footer {
  readonly root: Locator;
  readonly logo: Locator;
  readonly requestQuote: Locator;
  readonly copyright: Locator;
  readonly phoneLinks: Locator;
  readonly emailLinks: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator(LAYOUT.footer).first();
    this.logo = this.root.getByRole('img', { name: /logo/i }).first();
    this.requestQuote = this.root.getByRole('link', { name: exactly('Request a Quote') });
    this.copyright = this.root.getByText(/©/).first();
    this.phoneLinks = this.root.locator('a[href^="tel:"]');
    // Emails are obfuscated by Cloudflare: href is either mailto: (after its
    // script runs) or a /cdn-cgi/l/email-protection link (before).
    this.emailLinks = this.root.locator('a[href^="mailto:"], a[href*="email-protection"]');
  }

  // ------------------------------------------------------------- locators ---

  heading(name: string | RegExp): Locator {
    return this.root.getByRole('heading', { name: typeof name === 'string' ? exactly(name) : name });
  }

  /** "Quick Links" column. */
  quickLink(label: string): Locator {
    return this.root.getByRole('link', { name: exactly(label) }).first();
  }

  /** "Our Services" column. */
  serviceLink(label: string): Locator {
    return this.root.getByRole('link', { name: exactly(label) }).first();
  }

  /** Privacy Policy / Terms of Service / Cookie Policy. */
  legalLink(label: string): Locator {
    return this.root.getByRole('link', { name: exactly(label) }).first();
  }

  /** Social icon links have no text, so they are found by their host. */
  socialLink(host: string): Locator {
    return this.root.locator(`a[href*="${host}"]`).first();
  }

  phoneLink(number: string): Locator {
    return this.root.locator(`a[href="tel:${number}"]`).first();
  }

  // -------------------------------------------------------------- actions ---

  async scrollIntoView(): Promise<void> {
    await this.root.scrollIntoViewIfNeeded();
  }

  /**
   * Unique same-site URLs linked from the footer (hash removed; tel:, mailto:
   * and Cloudflare email-protection links excluded). Used by the broken-link check.
   */
  async internalUrls(): Promise<string[]> {
    return this.root.locator('a[href]').evaluateAll((anchors) => {
      const urls = anchors
        .map((a) => (a as HTMLAnchorElement).href)
        .filter((h) => h.startsWith(location.origin) && !h.includes('/cdn-cgi/'))
        .map((h) => h.split('#')[0]);
      return Array.from(new Set(urls));
    });
  }
}