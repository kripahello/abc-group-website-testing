# abc-group-website-testing

Playwright and TypeScript tests for the ABC Group website. See the [test plan](TEST-PLAN.md) for coverage, known defects, and staging checks.

```sh
npm ci
npx playwright install
npx playwright test --project=chromium
npx playwright test
npx playwright show-report
```

The browser suite downloads each public page and its same-origin JavaScript and CSS once per run, then replays them locally across all browser projects. This exercises the site's actual markup and client-side validation. Browser requests outside the snapshot are blocked, and inquiry and appointment submissions are intercepted.

Run the separate production smoke suite with `npx playwright test --config=playwright.prod.config.ts`. It sends four read-only GET requests, including a check for a 404. Server-side form validation, storage, and delivery require a staging environment.

New browser specs should import `test` and `expect` from `tests/e2e/support/fixtures.ts` to use the same replay and network blocking. Import `siteLayout(page)` from `tests/e2e/support/site.ts` for the navbar and footer. Add public routes to the tables in that file to capture and smoke-test them.
