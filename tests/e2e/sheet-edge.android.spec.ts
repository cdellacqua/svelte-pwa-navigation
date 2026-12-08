import { expect, test, type Locator, type Page } from '@playwright/test';
import { clickButton, open } from './helpers.js';

type Vec = { x: number; y: number };
type Box = Vec & { width: number; height: number };

// `sign` is the direction, along the axis, in which a sheet leaves through the edge.
const EDGES = [
	{ edge: 'bottom', axis: 'y', sign: 1 },
	{ edge: 'top', axis: 'y', sign: -1 },
	{ edge: 'left', axis: 'x', sign: -1 },
	{ edge: 'right', axis: 'x', sign: 1 }
] as const;
type Edge = (typeof EDGES)[number];

const [BOTTOM, TOP, LEFT, RIGHT] = EDGES;
const SIZE = { x: 'width', y: 'height' } as const;
const OTHER_AXIS = { x: 'y', y: 'x' } as const;

const sheet = (page: Page) => page.locator('.sheet-surface__inner');
const orders = (page: Page) => page.getByRole('list', { name: 'Orders' });

/** Opens the sheet and returns its position in each frame, until it stops. */
async function openSheet(page: Page, { edge }: Edge): Promise<Box[]> {
	await open(page, '/overlay');
	await page.getByRole('radio', { name: edge, exact: true }).check();
	const frames = await startRecording(page);
	await clickButton(page, 'Open edge sheet');
	await expect(sheet(page)).toBeVisible();
	await untilStill(page);
	return frames();
}

async function startRecording(page: Page): Promise<() => Promise<Box[]>> {
	const recording = await page.evaluateHandle(() => {
		const boxes: Box[] = [];
		requestAnimationFrame(function sample() {
			const el = document.querySelector('.sheet-surface__inner');
			if (el) {
				boxes.push(el.getBoundingClientRect().toJSON());
			}
			requestAnimationFrame(sample);
		});
		return boxes;
	});
	return () => recording.jsonValue();
}

/** Waits until the sheet, if any, has been in the same place for many frames. */
async function untilStill(page: Page): Promise<void> {
	await page.evaluate(
		() =>
			new Promise<void>((resolve) => {
				let previous = '';
				let stillFrames = 0;
				requestAnimationFrame(function check() {
					const el = document.querySelector('.sheet-surface__inner');
					const current = JSON.stringify(el?.getBoundingClientRect() ?? null);
					stillFrames = current === previous ? stillFrames + 1 : 0;
					previous = current;
					if (stillFrames === 20) {
						resolve();
					} else {
						requestAnimationFrame(check);
					}
				});
			})
	);
}

async function boxOf(locator: Locator): Promise<Box> {
	const box = await locator.boundingBox();
	if (!box) {
		throw new Error('not visible');
	}
	return box;
}

function centerOf(box: Box): Vec {
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** The coordinate of the side of the box at the edge. */
function sideOf(box: Box, { axis, sign }: Edge): number {
	return sign === 1 ? box[axis] + box[SIZE[axis]] : box[axis];
}

async function expectFlush(page: Page, edge: Edge): Promise<void> {
	const side = sideOf(await boxOf(sheet(page)), edge);
	expect(side).toBeCloseTo(sideOf(await boxOf(page.locator('.overlay-host')), edge), 0);
}

/** Puts a finger down and moves it towards the edge, or away from it if `distance` is negative. */
async function press(page: Page, from: Vec, { axis, sign }: Edge, distance: number) {
	// Unlike synthetic events, these also cause native scrolling.
	const client = await page.context().newCDPSession(page);
	const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: Vec[]) =>
		client.send('Input.dispatchTouchEvent', { type, touchPoints });

	await send('touchStart', [from]);
	const steps = 10;
	for (let i = 1; i <= steps; i++) {
		await send('touchMove', [{ ...from, [axis]: from[axis] + (sign * distance * i) / steps }]);
	}
	return { release: () => send('touchEnd', []) };
}

/** Moves a finger 90px in 50ms, too little to dismiss the sheet if it weren't fast, and lifts it. */
async function flick(page: Page, from: Vec, { axis, sign }: Edge, pauseMs: number): Promise<void> {
	const client = await page.context().newCDPSession(page);
	const start = Date.now();
	// The browser takes longer than a finger, but believes these times.
	const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', ms: number, touchPoints: Vec[]) =>
		client.send('Input.dispatchTouchEvent', { type, touchPoints, timestamp: (start + ms) / 1000 });

	await send('touchStart', 0, [from]);
	for (let i = 1; i <= 5; i++) {
		await send('touchMove', i * 10, [{ ...from, [axis]: from[axis] + sign * 18 * i }]);
	}
	await send('touchEnd', 50 + pauseMs, []);
}

async function drag(page: Page, from: Vec, edge: Edge, distance: number): Promise<void> {
	const { release } = await press(page, from, edge, distance);
	await release();
	await untilStill(page);
}

/** The handle is on the side of the sheet opposite to the edge. */
async function grabber(page: Page): Promise<Vec> {
	return centerOf(await boxOf(sheet(page).locator('.grabber')));
}

for (const edge of EDGES) {
	const { axis, sign } = edge;

	test.describe(edge.edge, () => {
		test('is flush with the edge', async ({ page }) => {
			await openSheet(page, edge);
			await expectFlush(page, edge);

			if (axis === 'x') {
				const { y, height } = await boxOf(sheet(page));
				const host = await boxOf(page.locator('.overlay-host'));
				expect({ y, height }).toEqual({ y: host.y, height: host.height });
			}
		});

		test('enters from the edge', async ({ page }) => {
			const centers = (await openSheet(page, edge)).map(centerOf);
			const last = centers[centers.length - 1];
			const size = (await boxOf(sheet(page)))[SIZE[axis]];

			// How far along it is on its way out, zero being its place.
			const offsets = centers.map((center) => sign * (center[axis] - last[axis]));
			expect(offsets[0]).toBeGreaterThan(size * 0.5);
			expect(offsets.filter((o) => o > size * 0.1 && o < size * 0.9).length).toBeGreaterThan(1);
			for (let i = 1; i < offsets.length; i++) {
				expect(offsets[i]).toBeLessThanOrEqual(offsets[i - 1] + 1);
			}

			for (const center of centers) {
				expect(Math.abs(center[OTHER_AXIS[axis]] - last[OTHER_AXIS[axis]])).toBeLessThan(2);
			}
		});

		test('dragging towards the edge dismisses it', async ({ page }) => {
			await openSheet(page, edge);
			const before = centerOf(await boxOf(sheet(page)));

			const { release } = await press(page, await grabber(page), edge, 200);
			await expect
				.poll(async () => sign * (centerOf(await boxOf(sheet(page)))[axis] - before[axis]))
				.toBeGreaterThan(150);

			const frames = await startRecording(page);
			await release();
			await expect(sheet(page)).toHaveCount(0);

			const after = centerOf((await frames()).at(-1)!);
			expect(sign * (after[axis] - before[axis])).toBeGreaterThan(200);
			expect(Math.abs(after[OTHER_AXIS[axis]] - before[OTHER_AXIS[axis]])).toBeLessThan(2);
		});

		test("dragging a little doesn't dismiss it", async ({ page }) => {
			await openSheet(page, edge);
			const before = centerOf(await boxOf(sheet(page)));

			const { release } = await press(page, await grabber(page), edge, 60);
			await expect
				.poll(async () => sign * (centerOf(await boxOf(sheet(page)))[axis] - before[axis]))
				.toBeGreaterThan(30);

			// Otherwise it's a flick.
			await untilStill(page);
			await release();
			await untilStill(page);
			await expectFlush(page, edge);
		});

		test('flicking towards the edge dismisses it', async ({ page }) => {
			await openSheet(page, edge);
			await flick(page, await grabber(page), edge, 8);
			await expect(sheet(page)).toHaveCount(0);
		});

		test("stopping before lifting the finger isn't flicking", async ({ page }) => {
			await openSheet(page, edge);
			await flick(page, await grabber(page), edge, 150);
			await untilStill(page);
			await expectFlush(page, edge);
		});

		test("dragging the opposite way doesn't dismiss it", async ({ page }) => {
			await openSheet(page, edge);
			const before = await boxOf(sheet(page));

			const { release } = await press(page, centerOf(before), edge, -180);
			expect(await boxOf(sheet(page))).toEqual(before);
			await release();
			await untilStill(page);
			expect(await boxOf(sheet(page))).toEqual(before);
		});
	});
}

test('the edge can change while the sheet is open', async ({ page }) => {
	await openSheet(page, BOTTOM);
	await sheet(page).getByRole('textbox', { name: 'Notes' }).fill('Leave at the door');

	const radii = [
		{ ...RIGHT, radius: '16px 0px 0px 16px' },
		{ ...TOP, radius: '0px 0px 16px 16px' },
		{ ...LEFT, radius: '0px 16px 16px 0px' }
	];
	for (const edge of radii) {
		await sheet(page).getByRole('radio', { name: edge.edge, exact: true }).check();
		await untilStill(page);
		await expectFlush(page, edge);
		await expect(page.locator('.sheet-surface__inner')).toHaveCSS('border-radius', edge.radius);
	}
	await expect(sheet(page).getByRole('textbox', { name: 'Notes' })).toHaveValue(
		'Leave at the door'
	);

	const { y } = await boxOf(sheet(page));
	const { x } = await grabber(page);
	await drag(page, { x, y: y + 20 }, BOTTOM, 300);
	await expectFlush(page, LEFT);

	await drag(page, await grabber(page), LEFT, 200);
	await expect(sheet(page)).toHaveCount(0);
});

for (const edge of EDGES) {
	test(`a sheet on the ${edge.edge} fits its content, or fills the space`, async ({ page }) => {
		await page.setViewportSize({ width: 900, height: 2600 });
		await openSheet(page, edge);
		const size = async () => (await boxOf(sheet(page)))[SIZE[edge.axis]];
		const MAX_WIDTH = 28 * 16;
		const available = edge.axis === 'x' ? MAX_WIDTH : 2600 - 24;

		const fitting = await size();
		expect(fitting).toBeLessThan(available - 10);
		// It follows the content.
		await sheet(page)
			.locator('.grabber')
			.evaluate((el) => (el.style.margin = '10px'));
		expect((await size()) - fitting).toBeCloseTo(20, 0);

		await sheet(page).getByRole('checkbox', { name: 'Fill' }).check();
		await untilStill(page);
		expect(await size()).toBeCloseTo(available, 0);
		await expectFlush(page, edge);

		await page.setViewportSize({ width: 320, height: 500 });
		expect(await size()).toBeCloseTo((edge.axis === 'x' ? 320 : 500) - 24, 0);
	});
}

for (const edge of [LEFT, RIGHT]) {
	test(`a sheet on the ${edge.edge} scrolls vertically`, async ({ page }) => {
		await openSheet(page, edge);
		const scrollTop = () => orders(page).evaluate((el) => el.scrollTop);
		const from = centerOf(await boxOf(orders(page)));

		await drag(page, from, BOTTOM, -200);
		expect(await scrollTop()).toBeGreaterThan(100);
		await expectFlush(page, edge);

		const scrolled = await scrollTop();
		await drag(page, from, BOTTOM, 100);
		expect(await scrollTop()).toBeLessThan(scrolled);
		await expectFlush(page, edge);

		// Where the list is vertically doesn't matter to a horizontal drag.
		await drag(page, from, edge, 180);
		await expect(sheet(page)).toHaveCount(0);
	});

	test(`dragging in a text input doesn't move a sheet on the ${edge.edge}`, async ({ page }) => {
		await openSheet(page, edge);
		const before = await boxOf(sheet(page));
		const notes = sheet(page).getByRole('textbox', { name: 'Notes' });

		const { release } = await press(page, centerOf(await boxOf(notes)), edge, 150);
		expect(await boxOf(sheet(page))).toEqual(before);
		await release();
		await untilStill(page);

		await notes.tap();
		await page.keyboard.type('Leave at the door');
		await expect(notes).toHaveValue('Leave at the door');
	});
}

test('a sheet at the top is dragged only once its content is scrolled to the end', async ({
	page
}) => {
	await openSheet(page, TOP);
	const from = centerOf(await boxOf(orders(page)));

	await drag(page, from, TOP, 200);
	await expectFlush(page, TOP);
	expect(await orders(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(100);

	await orders(page).evaluate((el) => el.scrollTo(0, el.scrollHeight));
	await drag(page, from, TOP, 200);
	await expect(sheet(page)).toHaveCount(0);
});
