import { expect, test, type Page } from '@playwright/test';
import { clickButton, open, settle } from './helpers.js';

declare global {
	interface Window {
		liveCloseWatchers: number;
	}
}

// Chromium on desktop turns Escape into the close request that Android's back button would send.
function pressBack(page: Page): Promise<void> {
	return page.keyboard.press('Escape');
}

async function back(page: Page): Promise<void> {
	await pressBack(page);
	await settle(page);
}

function heading(page: Page, name: string) {
	return page.getByRole('heading', { name, exact: true });
}

// Without a live watcher, back presses reach the browser's history.
async function expectBackIntercepted(page: Page, intercepted: boolean): Promise<void> {
	await expect.poll(() => page.evaluate(() => window.liveCloseWatchers)).toBe(intercepted ? 1 : 0);
}

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		// Hides Escape from the library's own key handlers, leaving only the close request.
		window.addEventListener(
			'keydown',
			(e) => {
				if (e.key === 'Escape') {
					e.stopImmediatePropagation();
				}
			},
			true
		);

		type Watcher = EventTarget & { destroy(): void };
		const scope = window as unknown as { CloseWatcher: new () => Watcher };
		window.liveCloseWatchers = 0;
		scope.CloseWatcher = class extends scope.CloseWatcher {
			constructor() {
				super();
				window.liveCloseWatchers++;
				this.addEventListener('close', () => window.liveCloseWatchers--);
			}
			destroy() {
				window.liveCloseWatchers--;
				super.destroy();
			}
		};
	});
});

test.describe('stack', () => {
	const root = 'Root Screen';

	test.beforeEach(({ page }) => open(page, '/stack'));

	test('pops the top entry, then releases back', async ({ page }) => {
		await expectBackIntercepted(page, false);

		await clickButton(page, 'Open order flow');
		await expect(heading(page, 'Order Timeline')).toBeVisible();
		await expectBackIntercepted(page, true);

		await back(page);
		await expect(heading(page, root)).toBeVisible();
		await expectBackIntercepted(page, false);
	});

	test('pops one entry at a time after a pushMany', async ({ page }) => {
		await clickButton(page, 'Open batched review flow');
		await expect(heading(page, 'Product Details')).toBeVisible();
		await settle(page);

		await back(page);
		await expect(heading(page, 'Order Timeline')).toBeVisible();
		await expectBackIntercepted(page, true);

		await back(page);
		await expect(heading(page, root)).toBeVisible();
		await expectBackIntercepted(page, false);
	});

	test('handles presses made during a transition', async ({ page }) => {
		await clickButton(page, 'Open batched review flow');
		await expect(heading(page, 'Product Details')).toBeVisible();
		await settle(page);

		await pressBack(page);
		await pressBack(page);
		await expect(heading(page, root)).toBeVisible();
		await expectBackIntercepted(page, false);
	});
});

test.describe('overlay', () => {
	const lastResult = (page: Page, value: string) =>
		expect(page.locator('article', { hasText: 'Last Result' })).toContainText(value);

	for (const [button, title] of [
		['Open dialog', 'Discard draft order?'],
		['Open overlay', 'Recommended delivery update'],
		['Open sheet', 'Choose shipping speed']
	]) {
		test(`dismisses: ${button}`, async ({ page }) => {
			await open(page, '/overlay');
			await clickButton(page, button);
			await expect(heading(page, title)).toBeVisible();

			await back(page);
			await expect(heading(page, title)).toHaveCount(0);
			await lastResult(page, 'dismissed');
			await expectBackIntercepted(page, false);
		});
	}

	test('dismisses nested sheets one at a time', async ({ page }) => {
		await open(page, '/overlay');
		await clickButton(page, 'Open sheet');
		await clickButton(page, 'Open nested sheet');
		await expect(heading(page, 'Choose shipping speed · Layer 2')).toBeVisible();

		await back(page);
		await expect(heading(page, 'Choose shipping speed · Layer 2')).toHaveCount(0);
		await expect(heading(page, 'Choose shipping speed')).toBeVisible();

		await back(page);
		await expect(heading(page, 'Choose shipping speed')).toHaveCount(0);
	});

	test('a non-dismissible dialog consumes back without closing', async ({ page }) => {
		const title = 'Accept the new terms?';
		await open(page, '/overlay');
		await clickButton(page, 'Open non-dismissible dialog');
		await expect(heading(page, title)).toBeVisible();

		await back(page);
		await back(page);
		await expect(heading(page, title)).toBeVisible();
		await expectBackIntercepted(page, true);
	});

	test('systemBack={false} opts out', async ({ page }) => {
		await open(page, '/overlay?systemBack=false');
		await clickButton(page, 'Open sheet');
		await expect(heading(page, 'Choose shipping speed')).toBeVisible();
		await settle(page);
		await expectBackIntercepted(page, false);

		await back(page);
		await expect(heading(page, 'Choose shipping speed')).toBeVisible();
	});
});

test.describe('overlay, tabs and stacks combined', () => {
	const root = 'Root stack screen';
	const dialog = 'First tab root';
	// The sheet's title is also the title of the screen beneath it.
	const sheet = (page: Page) => page.getByText('This sheet is presented from');

	test.beforeEach(({ page }) => open(page, '/mixed'));

	test('dismisses the sheet before popping the stack', async ({ page }) => {
		await clickButton(page, 'Push');
		await clickButton(page, 'Open sheet');
		await expect(sheet(page)).toBeVisible();

		await back(page);
		await expect(sheet(page)).toHaveCount(0);
		await expect(heading(page, root)).toHaveCount(0);
		await expectBackIntercepted(page, true);

		await back(page);
		await expect(heading(page, root)).toBeVisible();
		await expectBackIntercepted(page, false);
	});

	test('dismisses the overlay first even if the stack was pushed later', async ({ page }) => {
		await clickButton(page, 'Open dialog');
		await expect(heading(page, dialog)).toBeVisible();
		// The dialog covers the button, as if the app pushed on its own.
		await page.getByText('Push', { exact: true }).dispatchEvent('click');
		await settle(page);

		await back(page);
		await expect(heading(page, dialog)).toHaveCount(0);
		await expect(heading(page, root)).toHaveCount(0);

		await back(page);
		await expect(heading(page, root)).toBeVisible();
	});

	test('ignores the stacks of inactive tabs', async ({ page }) => {
		await clickButton(page, 'Push');
		await expectBackIntercepted(page, true);

		await page.getByRole('tab').nth(1).click();
		await expectBackIntercepted(page, false);
		await back(page);

		await page.getByRole('tab').nth(0).click();
		await settle(page);
		await expect(heading(page, root)).toHaveCount(0);
		await expectBackIntercepted(page, true);

		await back(page);
		await expect(heading(page, root)).toBeVisible();
	});
});
