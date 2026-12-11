import { expect, type Locator, type Page } from '@playwright/test';

export async function open(page: Page, path: string): Promise<void> {
	await page.goto(path);
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
}

export function clickButton(page: Page, name: string): Promise<void> {
	return page.getByRole('button', { name, exact: true }).click();
}

/** Long enough for a transition to end, to catch a press that does more than it should. */
export function settle(page: Page): Promise<void> {
	return page.waitForTimeout(1000);
}

/** Waits for `el` to stop being transformed, e.g. for a surface to finish entering. */
export async function atRest(el: Locator): Promise<void> {
	await expect.poll(() => el.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
}
