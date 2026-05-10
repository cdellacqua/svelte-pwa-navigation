<script lang="ts">
	import { onDestroy, type Component as SvelteComponent } from 'svelte';
	import { setTabEntryCtx } from './context.js';
	import type { TabLifecyclePhaseMap } from './lifecycle.js';
	type TabLifecycleListeners = {
		[K in keyof TabLifecyclePhaseMap]?: Array<TabLifecyclePhaseMap[K]>;
	};

	let {
		Component,
		props = {},
		tabName,
		lifecycleListeners,
		useLifecycleListenerListenersChange,
		tabIndex,
		entryIndex,
		targetTabIndex,
		lastTabIndex
	}: {
		Component: SvelteComponent<Record<string, unknown>>;
		props?: Record<string, unknown>;
		tabName: string;
		lifecycleListeners: TabLifecycleListeners;
		useLifecycleListenerListenersChange(listeners: TabLifecycleListeners): void;
		tabIndex: number;
		entryIndex: number;
		targetTabIndex: number;
		lastTabIndex: number;
	} = $props();

	setTabEntryCtx({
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
