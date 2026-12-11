import { expect, test } from '@playwright/test';
import { open } from './helpers.js';

// A field that takes the focus as its sheet opens, as an app does to show the keyboard, gets it
// while the sheet is still coming in. When the keyboard is up, revealing the field before the sheet
// is in place would make the browser pan the page, to center a field that's still moving.
test('a field is revealed above the keyboard only once its sheet is in place', async ({ page }) => {
	await page.addInitScript(() => {
		// The keyboard comes up shortly after the field gets the focus.
		let covered = 0;
		const viewport = new EventTarget() as VisualViewport;
		Object.defineProperties(viewport, {
			height: { get: () => window.innerHeight - covered },
			width: { get: () => window.innerWidth },
			scale: { value: 1 },
			offsetTop: { value: 0 },
			offsetLeft: { value: 0 }
		});
		Object.defineProperty(window, 'visualViewport', { value: viewport });
		document.addEventListener('focusin', () => {
			setTimeout(() => {
				covered = 300;
				viewport.dispatchEvent(new Event('resize'));
			}, 100);
		});

		const reveals: string[] = [];
		Object.assign(window, { reveals });
		const scrollIntoView = Element.prototype.scrollIntoView;
		Element.prototype.scrollIntoView = function (options) {
			const sheet = this.closest('.sheet-surface__inner');
			reveals.push(sheet ? getComputedStyle(sheet).transform : 'outside');
			scrollIntoView.call(this, options);
		};
	});
	await open(page, '/overlay');
	await page.getByRole('radio', { name: 'bottom', exact: true }).check();

	await page.evaluate(() => {
		const button = [...document.querySelectorAll('button')].find(
			(b) => b.textContent?.trim() === 'Open edge sheet'
		);
		button!.click();
		requestAnimationFrame(function focus() {
			const notes = document.querySelector<HTMLInputElement>('.sheet-surface input[type="text"]');
			if (notes) notes.focus({ preventScroll: true });
			else requestAnimationFrame(focus);
		});
	});

	await expect
		.poll(() => page.evaluate(() => (window as unknown as { reveals: string[] }).reveals))
		.toEqual(['none']);
});

// iOS reports the keyboard's size only once it has finished moving.
test('sheets follow the keyboard as a field gets and loses the focus, not once it is reported', async ({
	page
}) => {
	await page.addInitScript(() => {
		let covered = 0;
		const viewport = new EventTarget() as VisualViewport;
		Object.defineProperties(viewport, {
			height: { get: () => window.innerHeight - covered },
			width: { get: () => window.innerWidth },
			scale: { value: 1 },
			offsetTop: { value: 0 },
			offsetLeft: { value: 0 }
		});
		Object.defineProperty(window, 'visualViewport', { value: viewport });
		const report = (next: number) =>
			setTimeout(() => {
				covered = next;
				viewport.dispatchEvent(new Event('resize'));
			}, 800);
		document.addEventListener('focusin', (event) => {
			if (event.target instanceof HTMLInputElement && event.target.type === 'text') report(300);
		});
		document.addEventListener('focusout', (event) => {
			if (event.target instanceof HTMLInputElement && event.target.type === 'text') report(0);
		});
	});
	await open(page, '/overlay');
	await page.getByRole('radio', { name: 'bottom', exact: true }).check();
	await page.getByRole('button', { name: 'Open edge sheet', exact: true }).click();
	const notes = page.locator('.sheet-surface').getByRole('textbox', { name: 'Notes' });
	const inset = () =>
		page
			.locator('.overlay-host')
			.evaluate((el) => parseFloat(el.style.getPropertyValue('--overlay-keyboard-inset')));

	// Where it is after a moment, still before the keyboard says where it ends.
	const after = (action: 'focus' | 'blur') =>
		notes.evaluate(
			(el: HTMLInputElement, action) =>
				new Promise<number>((resolve) => {
					el[action]();
					setTimeout(() => {
						const host = el.closest<HTMLElement>('.overlay-host')!;
						resolve(parseFloat(host.style.getPropertyValue('--overlay-keyboard-inset')));
					}, 400);
				}),
			action
		);

	// The first time, there's nothing to go by.
	expect(await after('focus')).toBe(0);
	await expect.poll(inset).toBeCloseTo(300, 0);

	expect(await after('blur')).toBeLessThan(250);
	await expect.poll(inset).toBeCloseTo(0, 0);

	expect(await after('focus')).toBeGreaterThan(50);
	await expect.poll(inset).toBeCloseTo(300, 0);
	// Sizes from before it's reported don't move it back.
	await page.waitForTimeout(1200);
	expect(await inset()).toBeCloseTo(300, 0);
});
