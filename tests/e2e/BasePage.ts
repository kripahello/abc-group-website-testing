import { expect, type Page } from '@playwright/test';

/**
 * Behaviour shared by every page of the site. Specs get an instance of this
 * as the `app` fixture.
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Cheap "did we land on a real page?" check: the title must not look like an
   * error page (Laravel's default 404 title is "Not Found").
   */
  async expectHealthyPage(): Promise<void> {
    await expect(this.page).not.toHaveTitle(/not found|404|server error|exception|forbidden/i);
    await expect(this.page).not.toHaveTitle('');
  }
}