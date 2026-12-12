import { expect, request } from '@playwright/test';
import { mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mainPages, policyPages, serviceCategories } from './site';

export const productionOrigin = 'https://abcgroupnepal.com';
export type SiteSnapshot = Record<string, { contentType: string; body: string }>;

export default async function captureSite() {
  const client = await request.newContext({ baseURL: productionOrigin });
  const snapshot: SiteSnapshot = {};
  const assets = new Set<string>();

  async function capture(path: string) {
    const response = await client.get(path, { timeout: 20_000, maxRedirects: 0 });
    expect(response.status(), `Snapshot GET ${path}`).toBe(200);
    const body = await response.text();
    snapshot[path] = { contentType: response.headers()['content-type'], body };
    return body;
  }

  try {
    for (const { path } of [...mainPages, ...serviceCategories, ...policyPages]) {
      const html = await capture(path);
      for (const [, ref] of html.matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)) {
        const asset = new URL(ref, new URL(path, productionOrigin));
        if (asset.origin === productionOrigin && /\.(?:css|js)$/.test(asset.pathname)) {
          assets.add(asset.pathname + asset.search);
        }
      }
    }
    for (const path of assets) {
      await capture(path);
    }
  } finally {
    await client.dispose();
  }

  const directory = await mkdtemp(join(tmpdir(), 'abc-playwright-'));
  const file = join(directory, 'site.json');
  await writeFile(file, JSON.stringify(snapshot));
  process.env.ABC_PLAYWRIGHT_SNAPSHOT = file;
  return async () => {
    await unlink(file);
    await rmdir(directory);
  };
}
