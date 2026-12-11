<script lang="ts">
	import { onDestroy, type Component as SvelteComponent } from 'svelte';
	import { setTabEntryCtx } from './context.js';
	import { getSystemBackScope, setSystemBackScope } from '../system-back/context.ts';
	import type { TabLifecyclePhaseMap } from './lifecycle.js';
	import { tabOffset } from './offset.js';
	type TabLifecycleListeners = {
		[K in keyof TabLifecyclePhaseMap]?: Array<TabLifecyclePhaseMap[K]>;
	};

	let {
		Component,
		props = {},
		lifecycleListeners,
		useLifecycleListenerListenersChange,
		tabIndex,
		entryIndex,
		targetTabIndex,
		lastTabIndex
	}: {
		Component: SvelteComponent<Record<string, unknown>>;
		props?: Record<string, unknown>;
		lifecycleListeners: TabLifecycleListeners;
		useLifecycleListenerListenersChange(listeners: TabLifecycleListeners): void;
		tabIndex: number;
		entryIndex: number;
		targetTabIndex: number;
		lastTabIndex: number;
	} = $props();

	const parentBackScope = getSystemBackScope();
	setSystemBackScope({
		get active() {
			return entryIndex === targetTabIndex && parentBackScope.active;
		}
	});

	const offset = $derived(tabOffset({ tabIndex, entryIndex, targetTabIndex, lastTabIndex }));

	setTabEntryCtx({
		get offset() {
			return offset;
		},
		get tabIndex() {
			return tabIndex;
		},
		get entryIndex() {
			return entryIndex;
		},
		get targetTabIndex() {
			return targetTabIndex;
		},
		get lastTabIndex() {
			return lastTabIndex;
		},
		useLifecycleListener(lifecyclePhase, listener) {
			useLifecycleListenerListenersChange({
				...lifecycleListeners,
				[lifecyclePhase]: [...(lifecycleListeners[lifecyclePhase] ?? []), listener]
			});
			onDestroy(() => {
				useLifecycleListenerListenersChange({
					...lifecycleListeners,
					[lifecyclePhase]: (lifecycleListeners[lifecyclePhase] ?? []).filter((l) => l !== listener)
				});
			});
		}
	});
</script>

<Component {...props} />
