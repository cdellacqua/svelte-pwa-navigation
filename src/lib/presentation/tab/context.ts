import { getContext, setContext } from 'svelte';
import type { SpringStore } from '@universal-stores/spring';
import type { TabLifecyclePhaseMap } from './lifecycle.js';

const TAB_CTX = Symbol('TabCtx');
const TAB_ENTRY_CTX = Symbol('TabEntryCtx');

export type TabCtx<TTabName extends string = string> = {
	tabIndex: SpringStore<number>;
	goToTab(name: TTabName): Promise<void>;
	readonly tabName: TTabName | undefined;
	readonly targetTabIndex: number;
	readonly tabNames: Array<TTabName>;
};

export type TabEntryCtx = {
	readonly tabIndex: number;
	readonly entryIndex: number;
	readonly targetTabIndex: number;
	readonly lastTabIndex: number;
	/**
	 * Where the tab is relative to the screen during a transition: 0 when it's in place, -1 one
	 * screen to the left, 1 one screen to the right.
	 */
	readonly offset: number;
	useLifecycleListener<K extends keyof TabLifecyclePhaseMap>(
		lifecyclePhase: K,
		listener: TabLifecyclePhaseMap[K]
	): void;
};

export function setTabCtx<TTabName extends string>(ctx: TabCtx<TTabName>): TabCtx<TTabName> {
	setContext(TAB_CTX, ctx);
	return ctx;
}

export function getTabCtx<TTabName extends string = string>(): TabCtx<TTabName> {
	const ctx = getContext<TabCtx<TTabName> | undefined>(TAB_CTX);
	if (!ctx) {
		throw new Error('missing tab context');
	}

	return ctx;
}

export function setTabEntryCtx(ctx: TabEntryCtx): TabEntryCtx {
	setContext(TAB_ENTRY_CTX, ctx);
	return ctx;
}

export function getTabEntryCtx(): TabEntryCtx {
	const ctx = getContext<TabEntryCtx | undefined>(TAB_ENTRY_CTX);
	if (!ctx) {
		throw new Error('missing tab entry context');
	}

	return ctx;
}
