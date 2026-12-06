import { expect, test } from '@playwright/test';

test('animates the hero, then expands only the activated card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const hero = page.getByRole('heading', { level: 1 });
  await expect(hero).toHaveCSS('animation-name', 'hero-entrance');
  await expect(hero).toHaveCSS('animation-iteration-count', '1');
  await expect(hero).toHaveCSS('animation-duration', '0.54s');

  const quote = page.getByRole('link', { name: 'Get a Free Quote' });
  await expect(quote).toHaveCSS('transition-property', 'background-color, border-color, box-shadow');
  await quote.hover();
  await expect(quote).toHaveCSS('background-color', 'rgb(255, 207, 57)');

  const card = page.locator('#lawn-maintenance');
  const summary = card.locator('summary');
  const otherCard = page.locator('#snow-cleanup');
  await card.scrollIntoViewIfNeeded();
  const restingHeight = await card.evaluate((element) => element.getBoundingClientRect().height);
  const otherHeight = await otherCard.evaluate((element) => element.getBoundingClientRect().height);
  await summary.hover();
  await expect(card).toHaveCSS('border-top-color', 'rgb(255, 223, 114)');
  expect(await card.evaluate((element) => element.getBoundingClientRect().height)).toBe(restingHeight);

  await page.mouse.move(0, 0);
  await page.getByRole('link', { name: 'See Services' }).focus();
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await expect(card).toHaveCSS('border-top-color', 'rgb(255, 223, 114)');
  await expect(summary).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('open', '');
  await expect.poll(() => card.evaluate((element) => element.getBoundingClientRect().height)).toBeGreaterThan(restingHeight + 40);
  await expect(card.locator('.service-indicator svg')).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
  expect(await otherCard.evaluate((element) => element.getBoundingClientRect().height)).toBe(otherHeight);
  await page.keyboard.press('Space');
  await expect(card).not.toHaveAttribute('open', '');
  await expect.poll(() => card.evaluate((element) => element.getBoundingClientRect().height)).toBe(restingHeight);
});

test('reduced motion disables the animation but preserves focus feedback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('animation-name', 'none');
  await expect(page.getByRole('link', { name: 'Get a Free Quote' })).toHaveCSS('transition-duration', '0s');
  const card = page.locator('#lawn-maintenance');
  const summary = card.locator('summary');
  await expect(card).toHaveCSS('transition-duration', '0s');
  await expect(card.locator('.service-indicator svg')).toHaveCSS('transition-duration', '0s');
  await page.getByRole('link', { name: 'See Services' }).focus();
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await expect(card).toHaveCSS('border-top-color', 'rgb(255, 223, 114)');
  await page.keyboard.press('Enter');
  await expect(card.getByRole('link', { name: 'Get a free quote for Lawn Maintenance' })).toBeVisible();
});

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('tapping a service still opens its preselected quote form', async ({ page }) => {
    await page.goto('/');
    const homeUrl = page.url();
    await page.locator('#lawn-maintenance summary').tap();
    await expect(page).toHaveURL(homeUrl);
    await page.getByRole('link', { name: 'Get a free quote for Lawn Maintenance' }).tap();
    await expect(page.getByLabel('Service needed')).toHaveValue('Lawn Maintenance');
  });
});
