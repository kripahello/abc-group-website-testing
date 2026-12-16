import { expect, test } from '@playwright/test';

const routes = [
  { path: '/', marker: /<title[^>]*>[^<]*ABC Group/i },
  { path: '/services', marker: /id=["']capabilities["']/ },
  { path: '/contact', marker: /id=["']contactForm["']/ },
];

for (const { path, marker } of routes) {
  test(`production GET ${path} serves the expected page`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/html');
    expect(await response.text()).toMatch(marker);
  });
}

test('production GET for an unknown page returns 404', async ({ request }) => {
  const response = await request.get('/playwright-missing-page', { maxRedirects: 0 });
  expect(response.status()).toBe(404);
});
