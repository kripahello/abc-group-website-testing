import { expect, type Page } from '@playwright/test';

export const exampleInquiry = {
  full_name: 'QA Example',
  email: 'visitor@example.com',
  phone: '9800000000',
  address: 'Biratnagar, Nepal',
  message: 'Playwright example inquiry for request verification.',
};

export function contactForm(page: Page) {
  const form = page.locator('#contactForm');
  const fields = {
    full_name: form.getByPlaceholder('Full Name'),
    email: form.getByPlaceholder('your@email.com'),
    phone: form.getByPlaceholder('+977 9800000000'),
    address: form.getByPlaceholder('Your address'),
    message: form.getByPlaceholder('Tell us how we can help...'),
  };
  const submit = form.getByRole('button', { name: 'Submit', exact: true });

  return {
    form,
    fields,
    submit,
    async fill(inquiry: typeof exampleInquiry) {
      for (const field of Object.keys(fields) as (keyof typeof fields)[]) {
        await fields[field].fill(inquiry[field]);
      }
    },
    async expectReady() {
      for (const field of Object.values(fields)) {
        await expect(field).toBeEditable();
      }
      await expect(submit).toBeEnabled();
    },
  };
}

export async function mockInquirySubmission(page: Page) {
  const submissions: URLSearchParams[] = [];
  await page.route('**/contact', async route => {
    if (route.request().method() !== 'POST') {
      await route.fallback();
      return;
    }
    submissions.push(new URLSearchParams(route.request().postData() ?? ''));
    await route.fulfill({ status: 200, contentType: 'text/plain', body: 'Intercepted by Playwright' });
  });
  return submissions;
}
