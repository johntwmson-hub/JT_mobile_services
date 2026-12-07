import { expect, test, type Page } from '@playwright/test';

const endpoint = 'https://formspree.io/f/testform';

async function fillRequest(page: Page, contact: string) {
  await page.goto('/contact/');
  await page.getByLabel('Name', { exact: true }).fill('Test Customer');
  await page.getByLabel('Phone or email').fill(contact);
  await page.getByLabel('Service needed').selectOption('Snow Cleanup');
  await page.getByLabel('Details').fill('Test request to clear a driveway.');
}

for (const [field, contact] of [['phone', '+1 (905) 555-0100'], ['email', 'customer@example.com']] as const) {
  test(`submits a ${field} quote request`, async ({ page }) => {
    let payload: string | null = null;
    await page.route(endpoint, async (route) => {
      expect(route.request().method()).toBe('POST');
      payload = route.request().postData();
      await route.fulfill({ json: { ok: true } });
    });

    await fillRequest(page, contact);
    await expect(page.locator('[data-quote-form]')).toHaveAttribute('action', endpoint);
    await page.getByRole('button', { name: 'Send Request' }).click();
    await expect(page.getByRole('status')).toContainText('Your request was sent');
    await expect(page).toHaveURL(/\/contact\/$/);
    expect(payload).toContain(`name="${field}"\r\n\r\n${contact}`);
    expect(payload).toContain('name="service"\r\n\r\nSnow Cleanup');
    expect(payload).toContain('New JT website quote request: {{ service }}');
    expect(payload).not.toContain('name="contact"');
    await expect(page.getByLabel('Details')).toHaveValue('');
  });
}

test('offers a phone link when Formspree is unconfigured', async ({ page }) => {
  await page.goto('http://127.0.0.1:14323/contact/#quote');
  const quote = page.getByRole('region', { name: 'Request a Free Quote' });
  await expect(quote).toContainText('Online quote requests are temporarily unavailable.');
  await expect(quote.getByRole('link', { name: '(905) 617-7728' })).toHaveAttribute('href', 'tel:+19056177728');
  await expect(quote.locator('form')).toHaveCount(0);
  await expect(quote.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('rejects invalid contact details without sending', async ({ page }) => {
  let submissions = 0;
  await page.route(endpoint, (route) => {
    submissions++;
    return route.abort();
  });
  await fillRequest(page, 'not a valid contact');
  await page.getByRole('button', { name: 'Send Request' }).click();
  const field = page.getByLabel('Phone or email');
  await expect(field).toBeFocused();
  expect(await field.evaluate((input: HTMLInputElement) => input.validationMessage)).toContain('valid phone number or email');
  expect(submissions).toBe(0);
});

test('keeps entered details after failure and allows a retry', async ({ page }) => {
  let attempts = 0;
  await page.route(endpoint, (route) => {
    attempts++;
    return attempts === 1 ? route.abort('failed') : route.fulfill({ json: { ok: true } });
  });
  await fillRequest(page, 'customer@example.com');
  const send = page.getByRole('button', { name: 'Send Request' });
  await send.click();
  await expect(page.getByRole('alert')).toContainText('Your details are still here');
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Test Customer');
  await expect(page.getByLabel('Phone or email')).toHaveValue('customer@example.com');
  await expect(page.getByLabel('Service needed')).toHaveValue('Snow Cleanup');
  await expect(page.getByLabel('Details')).toHaveValue('Test request to clear a driveway.');
  await send.click();
  await expect(page.getByRole('status')).toContainText('Your request was sent');
  expect(attempts).toBe(2);
});
