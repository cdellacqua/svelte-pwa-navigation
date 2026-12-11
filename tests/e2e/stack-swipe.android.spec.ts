import { expect, test } from '@playwright/test';
import { clickButton, open, settle } from './helpers.ts';

// The distance a swipe covers before it is decided, see StackRouter.
const DECISION_THRESHOLD = 10;

// Past 480px `stackSlide` stops moving screens by their whole width: a swipe must follow the finger
// anyway.
for (const width of [412, 1600]) {
	test(`a swipe back follows the finger on a screen ${width}px wide`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/stack');
		await clickButton(page, 'Open order flow');
		await settle(page);
		const panel = page.locator('.stack-surface__inner').last();
		const before = (await panel.boundingBox())!;

		const client = await page.context().newCDPSession(page);
		const from = { x: before.x + 5, y: before.y + before.height / 2 };
		const distance = 300;
		await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
		for (let i = 1; i <= 15; i++) {
			await client.send('Input.dispatchTouchEvent', {
				type: 'touchMove',
				touchPoints: [{ ...from, x: from.x + (distance * i) / 15 }]
			});
		}
		await settle(page);

		const moved = (await panel.boundingBox())!.x - before.x;
		expect(moved).toBeCloseTo(distance - DECISION_THRESHOLD, 0);
		await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	});
}
