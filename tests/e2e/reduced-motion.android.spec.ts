import { expect, test, type Locator, type Page } from '@playwright/test';
import { atRest, clickButton, open } from './helpers.ts';

// The distance a swipe covers before it is decided, see StackRouter.
const DECISION_THRESHOLD = 10;

test.use({ reducedMotion: 'reduce' });

/** Records the element's position and opacity in each frame, until stopped. */
async function record(page: Page, selector: string): Promise<() => Promise<Frame[]>> {
	const frames = await page.evaluateHandle((selector) => {
		const frames: Frame[] = [];
		requestAnimationFrame(function sample() {
			const el = document.querySelector(selector);
			if (el) {
				const { x, y } = el.getBoundingClientRect();
				frames.push({ x, y, opacity: Number(getComputedStyle(el).opacity) });
			}
			requestAnimationFrame(sample);
		});
		return frames;
	}, selector);
	return () => frames.jsonValue();
}
type Frame = { x: number; y: number; opacity: number };

function opacity(el: Locator): Promise<number> {
	return el.evaluate((el) => Number(getComputedStyle(el).opacity));
}

function expectFadeInPlace(frames: Frame[]): void {
	expect(frames.length).toBeGreaterThan(1);
	for (const frame of frames) {
		expect(frame.x).toBeCloseTo(frames[0].x, 0);
		expect(frame.y).toBeCloseTo(frames[0].y, 0);
	}
	expect(frames.some((frame) => frame.opacity < 1)).toBe(true);
	expect(frames.at(-1)!.opacity).toBe(1);
}

test('a sheet fades in without moving', async ({ page }) => {
	await open(page, '/overlay');
	const frames = await record(page, '.sheet-surface__inner');
	await clickButton(page, 'Open edge sheet');
	const panel = page.locator('.sheet-surface__inner');
	await expect.poll(() => opacity(panel)).toBe(1);
	expectFadeInPlace(await frames());
});

test('a screen fades in without moving', async ({ page }) => {
	await open(page, '/stack');
	const frames = await record(page, '.stack-renderer__layer:last-child .stack-surface__inner');
	await clickButton(page, 'Open order flow');
	const panel = page.locator('.stack-surface__inner').last();
	await expect.poll(() => opacity(panel)).toBe(1);
	expectFadeInPlace(await frames());
});

test('a swipe back fades the screen out in place', async ({ page }) => {
	await open(page, '/stack');
	await clickButton(page, 'Open order flow');
	const panel = page.locator('.stack-surface__inner').last();
	await expect.poll(() => opacity(panel)).toBe(1);
	const before = (await panel.boundingBox())!;

	const client = await page.context().newCDPSession(page);
	const from = { x: before.x + 5, y: before.y + before.height / 2 };
	const distance = 200;
	await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
	for (let i = 1; i <= 10; i++) {
		await client.send('Input.dispatchTouchEvent', {
			type: 'touchMove',
			touchPoints: [{ ...from, x: from.x + (distance * i) / 10 }]
		});
	}

	// `stackFade` fades over the distance `stackSlide` would have moved the screen.
	await expect
		.poll(() => opacity(panel))
		.toBeCloseTo(1 - (distance - DECISION_THRESHOLD) / Math.min(before.width, 480), 1);
	expect((await panel.boundingBox())!.x).toBeCloseTo(before.x, 0);
	await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
});

test('surfaces follow the preference as it changes', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await open(page, '/stack');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const frames = await record(page, '.stack-renderer__layer:last-child .stack-surface__inner');
	await clickButton(page, 'Open order flow');
	const panel = page.locator('.stack-surface__inner').last();
	await expect.poll(() => opacity(panel)).toBe(1);
	expectFadeInPlace(await frames());
});

test('the override wins over the system', async ({ page }) => {
	await open(page, '/stack');
	await page.getByLabel('Motion').selectOption('Full');
	const frames = await record(page, '.stack-renderer__layer:last-child .stack-surface__inner');
	await clickButton(page, 'Open order flow');
	const panel = page.locator('.stack-surface__inner').last();
	await atRest(panel);
	const rest = (await panel.boundingBox())!;
	expect((await frames()).some((frame) => frame.x > rest.x + 1)).toBe(true);
});
