import { clamp } from '$lib/math/clamp.js';

/**
 * Where a tab is relative to the screen, from -1 (one screen to the left) to 1 (one screen to the
 * right), following the transition from `lastTabIndex` to `targetTabIndex`.
 */
export function tabOffset({
	tabIndex,
	entryIndex,
	targetTabIndex,
	lastTabIndex
}: {
	tabIndex: number;
	entryIndex: number;
	targetTabIndex: number;
	lastTabIndex: number;
}): number {
	const direction = Math.sign(targetTabIndex - lastTabIndex);
	const travelDistance = Math.abs(targetTabIndex - lastTabIndex);
	if (travelDistance === 0) {
		return clamp(entryIndex - targetTabIndex, -1, 1);
	}

	const transitionProgress = clamp(Math.abs(tabIndex - lastTabIndex) / travelDistance, 0, 1);
	if (entryIndex === lastTabIndex) {
		return -direction * transitionProgress;
	}

	if (entryIndex === targetTabIndex) {
		return direction * (1 - transitionProgress);
	}

	return direction > 0 ? -1 : 1;
}
