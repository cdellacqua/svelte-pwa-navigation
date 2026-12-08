import { expect, test } from '@playwright/test';
import { clickButton, open, settle } from './helpers.js';

test("Escape doesn't pop a stack", async ({ page }) => {
	await open(page, '/stack');
	await clickButton(page, 'Open order flow');
	const detail = page.getByRole('heading', { name: 'Order Timeline', exact: true });
	await expect(detail).toBeVisible();
	await settle(page);

	await page.keyboard.press('Escape');
	await settle(page);
	await expect(detail).toBeVisible();
});

test('Escape dismisses an overlay', async ({ page }) => {
	await open(page, '/overlay');
	await clickButton(page, 'Open dialog');
	const dialog = page.getByRole('heading', { name: 'Discard draft order?', exact: true });
	await expect(dialog).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
});
