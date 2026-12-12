import type { Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { contactForm } from './support/contact';
import { openPage, siteLayout } from './support/site';

async function openAppointment(page: Page) {
  const { navbar, openNavigation } = siteLayout(page);
  const desktopTrigger = navbar.locator('button[onclick="openAppointmentModal()"]');
  const trigger = await desktopTrigger.isVisible()
    ? desktopTrigger
    : (await openNavigation()).getByRole('button', { name: 'Book Appointment', exact: true });
  await trigger.click();

  const dialog = page.locator('#appointmentModal');
  const form = dialog.locator('#appointmentForm');
  await expect(dialog.getByRole('heading', { name: 'Book Your Appointment' })).toBeVisible();

  return {
    dialog,
    firstName: form.locator('[name="first_name"]'),
    lastName: form.locator('[name="last_name"]'),
    email: form.locator('[name="email"]'),
    phone: form.locator('[name="phone"]'),
    service: form.locator('[name="service"]'),
    date: form.locator('[name="appointment_date"]'),
    time: form.locator('[name="appointment_time"]'),
    next: dialog.getByRole('button', { name: 'Next', exact: true }),
    back: dialog.getByRole('button', { name: 'Back', exact: true }),
    submit: dialog.locator('#submitBtn'),
    validation: dialog.locator('#validationAlert'),
  };
}

const visitor = { firstName: 'QA', lastName: 'Example', email: 'visitor@example.com', phone: '9800000000' };

async function fillPersonalInfo(appointment: Awaited<ReturnType<typeof openAppointment>>) {
  await appointment.firstName.fill(visitor.firstName);
  await appointment.lastName.fill(visitor.lastName);
  await appointment.email.fill(visitor.email);
  await appointment.phone.fill(visitor.phone);
}

test('booking validates personal info and preserves both steps when going back', async ({ page }) => {
  await openPage(page, '/');
  const appointment = await openAppointment(page);

  await appointment.next.click();
  await expect(appointment.validation).toBeVisible();
  await expect(appointment.validation).toContainText('Please fill in all required fields');
  await expect(appointment.service).toBeHidden();

  await fillPersonalInfo(appointment);
  await appointment.email.fill('visitor@');
  await appointment.next.click();
  await expect(appointment.validation).toBeVisible();
  await expect(appointment.validation).toContainText('Please enter a valid email address');
  await expect(appointment.service).toBeHidden();

  await appointment.email.fill(visitor.email);
  await appointment.next.click();
  await appointment.service.selectOption('consultation');
  await appointment.back.click();
  await expect(appointment.email).toHaveValue(visitor.email);
  await expect(appointment.firstName).toHaveValue(visitor.firstName);

  await appointment.next.click();
  await expect(appointment.service).toHaveValue('consultation');
  await page.keyboard.press('Escape');
  await expect(appointment.dialog).toBeHidden();

  const reopened = await openAppointment(page);
  await expect(reopened.firstName).toHaveValue('');
  await expect(reopened.email).toHaveValue('');
  await expect(reopened.service).toBeHidden();
});

test('booking preserves details after a mocked outage and succeeds when retried', async ({ page }) => {
  const responses = [
    { status: 503, json: { success: false, message: 'Booking is temporarily unavailable.' } },
    { status: 201, json: { success: true, message: 'Booking confirmed.' } },
  ];
  const submissions: string[] = [];
  await page.route('**/api/appointments', async route => {
    if (route.request().method() !== 'POST') {
      await route.fallback();
      return;
    }

    const response = responses[submissions.length];
    submissions.push(route.request().postData() ?? '');
    await route.fulfill(response ?? { status: 500, json: { message: 'Unexpected submission.' } });
  });

  await openPage(page, '/');
  const appointment = await openAppointment(page);
  await fillPersonalInfo(appointment);
  await appointment.next.click();

  await appointment.submit.click();
  expect(await appointment.service.evaluate(element => element.matches(':invalid'))).toBe(true);
  expect(submissions).toHaveLength(0);

  await appointment.service.selectOption('consultation');
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 2);
  const appointmentDate = date.toISOString().slice(0, 10);
  await appointment.date.fill(appointmentDate);
  await appointment.time.fill('10:30');
  await appointment.dialog.getByRole('heading', { name: 'Appointment Details', exact: true }).click();
  await expect(appointment.dialog.locator('#appointmentForm :invalid')).toHaveCount(0);

  const waitForBooking = (status: number) => page.waitForResponse(response =>
    response.url().endsWith('/api/appointments')
    && response.request().method() === 'POST'
    && response.status() === status,
  );
  await Promise.all([waitForBooking(503), appointment.submit.click()]);
  await expect(appointment.dialog.getByText('Booking is temporarily unavailable.', { exact: true })).toBeVisible();
  await expect(appointment.submit).toBeEnabled();
  await expect(appointment.service).toHaveValue('consultation');
  await expect(appointment.date).toHaveValue(appointmentDate);
  await expect(appointment.time).toHaveValue('10:30');
  expect(submissions).toHaveLength(1);

  await Promise.all([waitForBooking(201), appointment.submit.click()]);
  await expect(appointment.dialog.locator('#successText')).toHaveText('Booking confirmed.');
  await expect(appointment.dialog).toBeHidden();
  expect(submissions).toHaveLength(2);
  for (const submission of submissions) {
    expect(submission).toContain(visitor.email);
    expect(submission).toContain(appointmentDate);
  }
});

test('booking on Contact uses the booking form details', async ({ page }) => {
  await openPage(page, '/contact');
  const appointment = await openAppointment(page);
  await fillPersonalInfo(appointment);
  await expect(contactForm(page).fields.email).toHaveValue('');
  await expect(appointment.email).toHaveValue(visitor.email);
  await appointment.next.click();

  test.fail(true, 'On Contact the booking step reads the inquiry form email and phone IDs.');
  await expect(appointment.service).toBeVisible();
});
