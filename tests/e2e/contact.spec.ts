import { expect, test } from './support/fixtures';
import { contactForm, exampleInquiry, mockInquirySubmission } from './support/contact';
import { openPage } from './support/site';

test.beforeEach(async ({ page }) => {
  await openPage(page, '/contact');
});

test('contact page shows inquiry fields and a map link', async ({ page }) => {
  await contactForm(page).expectReady();
  await expect(page.getByRole('heading', { name: 'Our Location: Biratnagar' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Open in Google Maps/ })).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps/);
});

const invalidInquiries = [
  { scenario: 'blank name', field: 'full_name', value: '' },
  { scenario: 'blank email', field: 'email', value: '' },
  { scenario: 'malformed email', field: 'email', value: 'visitor@' },
  { scenario: 'blank phone', field: 'phone', value: '' },
  { scenario: 'blank address', field: 'address', value: '' },
  { scenario: 'blank message', field: 'message', value: '' },
  { scenario: 'nine-character message', field: 'message', value: '123456789' },
  { scenario: 'message padded with spaces', field: 'message', value: ' 123456789 ' },
] as const;

for (const { scenario, field, value } of invalidInquiries) {
  test(`inquiry blocks a ${scenario} before sending and preserves the other fields`, async ({ page }) => {
    const { form, fill, fields, submit } = contactForm(page);
    const submissions = await mockInquirySubmission(page);
    const inquiry = { ...exampleInquiry, [field]: value };
    await fill(inquiry);

    // Observe the submit event after the site's client-side validation has run.
    await form.evaluate(element => {
      window.addEventListener('submit', event => {
        if (event.target === element) {
          element.setAttribute('data-test-submit-prevented', String(event.defaultPrevented));
        }
      }, { once: true });
    });
    await submit.click();

    await expect(form).toHaveAttribute('data-test-submit-prevented', 'true');
    await expect(fields[field]).toHaveClass(/\bborder-red-500\b/);
    for (const name of Object.keys(fields) as (keyof typeof fields)[]) {
      await expect(fields[name]).toHaveValue(inquiry[name]);
    }
    expect(submissions).toHaveLength(0);
  });
}

test('a visitor can correct an inquiry and send a ten-character message', async ({ page }) => {
  const { fill, fields, submit } = contactForm(page);
  const submissions = await mockInquirySubmission(page);
  await fill({ ...exampleInquiry, message: '123456789' });

  await submit.click();
  await expect(fields.message).toHaveClass(/\bborder-red-500\b/);
  expect(submissions).toHaveLength(0);

  const message = '1234567890';
  await fields.message.fill(message);
  await submit.click();
  await expect(page.getByText('Intercepted by Playwright', { exact: true })).toBeVisible();
  expect(submissions).toHaveLength(1);
  expect(Object.fromEntries(submissions[0])).toMatchObject({ ...exampleInquiry, message });
});

test('malformed inquiry email shows a readable error', async ({ page }) => {
  const { fields, form } = contactForm(page);
  await fields.email.fill('visitor@');
  await fields.phone.click();
  await expect(fields.email).toHaveClass(/\bborder-red-500\b/);

  test.fail(true, 'The inquiry email validator targets a missing #emailError element.');
  await expect(form.getByText('Please enter a valid email address.', { exact: true })).toBeVisible();
});
