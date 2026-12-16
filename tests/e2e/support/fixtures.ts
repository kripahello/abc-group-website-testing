import { test as base } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { productionOrigin, type SiteSnapshot } from './snapshot';

export { expect } from '@playwright/test';

export const test = base.extend<{}, { snapshot: SiteSnapshot }>({
  snapshot: [async ({}, use) => {
    const file = process.env.ABC_PLAYWRIGHT_SNAPSHOT;
    if (!file) throw new Error('The public site snapshot was not captured.');
    await use(JSON.parse(await readFile(file, 'utf8')) as SiteSnapshot);
  }, { scope: 'worker' }],

  context: async ({ context, snapshot }, use) => {
    // Page-level mocks handle form writes. The browser makes no outbound requests.
    await context.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const entry = snapshot[url.pathname + url.search];

      if (request.method() === 'GET' && url.origin === productionOrigin && entry) {
        await route.fulfill({ status: 200, ...entry });
        return;
      }

      await route.abort('blockedbyclient');
    });
    await use(context);
  },
});
