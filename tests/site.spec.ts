import { expect, test } from '@playwright/test';

const pages = [
  ['/', /Hard work\. Honest service\. Right to you\./i],
  ['/services/', /Whatever the job, we’re equipped\./i],
  ['/about/', /Local\. Honest\. Fully committed\./i],
  ['/contact/', /Need a hand\? Let’s talk\./i],
] as const;

for (const width of [320, 390, 768, 1440]) {
  test(`all pages fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, heading] of pages) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page).toHaveTitle(/JT Mobile Services/);
      await page.evaluate(() => document.fonts.ready);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, `horizontal overflow on ${path} at ${width}px`).toBe(clientWidth);
    }
  });
}

test('all collapsed service cards have matching dimensions across layouts', async ({ page }) => {
  const widths = [...Array.from({ length: 71 }, (_, index) => 320 + index * 16), 390, 433, 897, 1920];
  for (const path of ['/', '/services/']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const sizes = await page.locator('.service-card').evaluateAll((cards) => cards.map((card) => {
        const { width, height } = card.getBoundingClientRect();
        return { width, height };
      }));
      expect(sizes).toHaveLength(8);
      for (const dimension of ['width', 'height'] as const) {
        const values = sizes.map((size) => size[dimension]);
        expect(Math.max(...values) - Math.min(...values), `${path} at ${width}px: card ${dimension}s`).toBeLessThan(0.5);
      }
    }
  }
});

test('opening another service closes the previous one on both pages', async ({ page }) => {
  for (const path of ['/', '/services/']) {
    await page.goto(path);
    const lawn = page.locator('#lawn-maintenance');
    const snow = page.locator('#snow-cleanup');

    await lawn.locator('summary').click();
    await expect(lawn.getByRole('link', { name: 'Get a free quote for Lawn Maintenance' })).toBeVisible();
    await snow.locator('summary').click();
    await expect(page.locator('.service-card[open]')).toHaveCount(1);
    await expect(lawn).not.toHaveAttribute('open', '');
    await expect(lawn.getByRole('link')).toBeHidden();
    await expect(snow.getByRole('link', { name: 'Get a free quote for Snow Cleanup' })).toBeVisible();

    await snow.locator('summary').click();
    await expect(page.locator('.service-card[open]')).toHaveCount(0);
  }
});

test('the yellow bar follows the grid without extra reserved space', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/services/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const { gridBottom, paddingBottom } = await page.locator('.service-grid').evaluate((grid) => ({
        gridBottom: grid.getBoundingClientRect().bottom + scrollY,
        paddingBottom: Number.parseFloat(getComputedStyle(grid.closest('section')!).paddingBottom),
      }));
      const bar = page.locator('.yellow-band');
      const barPosition = () => bar.evaluate((element) => element.getBoundingClientRect().top + scrollY);
      const initialPosition = await barPosition();
      expect(initialPosition - gridBottom).toBeCloseTo(paddingBottom, 0);

      const summary = page.locator('#gutter-cleaning summary');
      await summary.click();
      await expect.poll(barPosition).toBeGreaterThan(initialPosition + 40);
      await summary.click();
      await expect.poll(barPosition).toBeCloseTo(initialPosition, 0);
      await expect(page.locator('.service-card[open]')).toHaveCount(0);
    }
  }
});

test('switching cards in the same row does not make the yellow bar dip or bounce', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/', '/services/']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#lawn-maintenance summary').click();
    await expect(page.locator('.service-grid-frame')).not.toHaveClass(/is-animating/);
    const nextSummary = page.locator('#snow-cleanup summary');
    await nextSummary.scrollIntoViewIfNeeded();

    const positions = await nextSummary.evaluate(async (summary) => {
      const bar = document.querySelector('.yellow-band')!;
      const position = () => bar.getBoundingClientRect().top + scrollY;
      const samples = [position()];
      (summary as HTMLElement).click();
      const endTime = performance.now() + 500;
      do {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        samples.push(position());
      } while (performance.now() < endTime);
      return samples;
    });

    await expect(page.locator('#snow-cleanup')).toHaveAttribute('open', '');
    const start = positions[0]!;
    const end = positions.at(-1)!;
    expect(Math.min(...positions)).toBeGreaterThanOrEqual(Math.min(start, end) - 1);
    expect(Math.max(...positions)).toBeLessThanOrEqual(Math.max(start, end) + 1);
    const direction = end >= start ? 1 : -1;
    for (let index = 1; index < positions.length; index++) {
      expect(direction * (positions[index]! - positions[index - 1]!)).toBeGreaterThanOrEqual(-1);
    }
  }
});

test('services expand in place on both pages and link to a preselected quote', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  const gutters = page.locator('#gutter-cleaning');
  const serviceName = 'Gutters & Pressure Washing';
  const quote = gutters.getByRole('link', { name: `Get a free quote for ${serviceName}` });
  const homeUrl = page.url();
  await expect(gutters.locator('.service-title')).toHaveText(serviceName);
  await expect(quote).toBeHidden();
  await gutters.locator('summary').click();
  await expect(quote).toBeVisible();
  await expect(gutters.locator('.service-panel')).toContainText('gutter cleaning, pressure washing or both');
  await expect(page).toHaveURL(homeUrl);
  await gutters.locator('summary').click();
  await expect(quote).toBeHidden();

  await page.getByRole('link', { name: 'See Services' }).click();
  await expect(page).toHaveURL(/\/services\/$/);
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(8);
  await gutters.locator('summary').click();
  await expect(page).toHaveURL(/\/services\/$/);
  await quote.click();
  await expect(page).toHaveURL(/\/contact\/\?service=gutter-cleaning#quote$/);
  await expect(page.getByLabel('Service needed')).toHaveValue(serviceName);
  await expect(page.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('main a[href="tel:+19056177728"]')).toBeVisible();
  await expect(page.locator('main a[href="sms:+19056177728"]')).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'info@jtmobileservices.ca' })).toHaveAttribute('href', 'mailto:info@jtmobileservices.ca');
  await expect(page.getByText('Milton, Ontario, and surrounding communities', { exact: true })).toBeVisible();
  await expect(page.locator('main a[href="https://www.instagram.com/JT_mobile_services/"]')).toBeVisible();
});
