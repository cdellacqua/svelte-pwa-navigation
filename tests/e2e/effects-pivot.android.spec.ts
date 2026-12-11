import { expect, test, type Locator } from '@playwright/test';
import { atRest, clickButton, open } from './helpers.ts';

// The distance a swipe covers before it is decided, see StackRouter.
const DECISION_THRESHOLD = 10;

/** Where `point`, in `el`'s own coordinates, is on the screen, given `el`'s untransformed box. */
function transformed(el: Locator, box: { x: number; y: number }, point: { x: number; y: number }) {
	return el.evaluate(
		(el, { box, point }) => {
			const style = getComputedStyle(el);
			const matrix = new DOMMatrix(style.transform === 'none' ? undefined : style.transform);
			const [ox, oy] = style.transformOrigin.split(' ').map(parseFloat);
			const p = matrix.transformPoint(new DOMPoint(point.x - ox, point.y - oy));
			return { x: box.x + p.x + ox, y: box.y + p.y + oy };
		},
		{ box, point }
	);
}

// The `/effects` demo's screens swing around their bottom-left corner: the point under the finger
// must follow it anyway.
for (const fromTop of [0.15, 0.5]) {
	test(`a screen swinging around its corner follows the finger grabbing it ${fromTop * 100}% from the top`, async ({
		page
	}) => {
		await open(page, '/effects');
		await clickButton(page, 'Push');
		// The first tab's root and the screen pushed on it, then the second tab's root.
		const panel = page.locator('.stack-surface__inner').nth(1);
		await atRest(panel);
		const box = (await panel.boundingBox())!;
		const from = { x: box.x + 8, y: box.y + box.height * fromTop };
		const grab = { x: from.x - box.x, y: from.y - box.y };

		const client = await page.context().newCDPSession(page);
		await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
		for (const distance of [60, 160]) {
			for (let i = 1; i <= 4; i++) {
				await client.send('Input.dispatchTouchEvent', {
					type: 'touchMove',
					touchPoints: [{ ...from, x: from.x + distance - 40 + (40 * i) / 4 }]
				});
			}

			await expect
				.poll(async () => (await transformed(panel, box, grab)).x - from.x)
				.toBeCloseTo(distance - DECISION_THRESHOLD, 0);
		}
		await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	});
}
