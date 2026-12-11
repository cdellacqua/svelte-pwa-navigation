import { expect, test, type Locator, type Page } from '@playwright/test';
import { atRest, clickButton, open, settle } from './helpers.ts';

type Point = { x: number; y: number };

async function swipeRight(page: Page, from: Point, distance = 200): Promise<void> {
	const client = await page.context().newCDPSession(page);
	await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
	for (let i = 1; i <= 10; i++) {
		await client.send('Input.dispatchTouchEvent', {
			type: 'touchMove',
			touchPoints: [{ ...from, x: from.x + (distance * i) / 10 }]
		});
	}
	await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function center(el: Locator): Promise<Point> {
	const box = (await el.boundingBox())!;
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function openDetail(page: Page): Promise<Locator> {
	await open(page, '/stack');
	await clickButton(page, 'Open order flow');
	const panel = page.locator('.stack-surface__inner').last();
	await atRest(panel);
	return panel;
}

const panels = (page: Page) => page.locator('.stack-surface__inner');

test('a screen goes back on a swipe from its middle', async ({ page }) => {
	const panel = await openDetail(page);
	await swipeRight(page, await center(panel.locator('.hint')));
	await expect(panels(page)).toHaveCount(1);
});

test('a strip that can scroll back keeps the swipe', async ({ page }) => {
	const panel = await openDetail(page);
	const strip = panel.getByLabel('Sizes');
	await strip.evaluate((el) => (el.scrollLeft = 100));
	await swipeRight(page, await center(strip));
	await settle(page);
	await expect(panels(page)).toHaveCount(2);
});

test('a text field keeps the swipe', async ({ page }) => {
	const panel = await openDetail(page);
	await swipeRight(page, await center(panel.getByLabel('Note')));
	await settle(page);
	await expect(panels(page)).toHaveCount(2);
});

test('a screen with a narrowed zone ignores a swipe from its middle', async ({ page }) => {
	await openDetail(page);
	await clickButton(page, 'Push deeper screen');
	const panel = panels(page).last();
	await atRest(panel);
	await swipeRight(page, await center(panel));
	await settle(page);
	await expect(panels(page)).toHaveCount(3);
});
