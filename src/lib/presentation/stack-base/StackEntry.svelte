<script lang="ts">
	import { onDestroy, type Component as SvelteComponent } from 'svelte';
	import type { DragEdge } from '../../gestures/index.js';
	import { setStackEntryCtx, type DragOffset } from './context.ts';
	import { getSystemBackScope, setSystemBackScope } from '../system-back/context.ts';
	import type { StackRendererEntry } from './stack-renderer.ts';
	let {
		Component,
		props = {},
		dismissible = $bindable(),
		draggableEl = $bindable(),
		dragOffset = $bindable(null),
		swipeBackZone = $bindable(null),
		dismissEdge = $bindable('bottom'),
		lifecycleListeners = $bindable(),
		stackIndex,
		entryIndex,
		isTop
	}: {
		Component: SvelteComponent<Record<string, unknown>>;
		props?: Record<string, unknown>;
		dismissible: boolean;
		draggableEl?: HTMLElement | null;
		dragOffset?: DragOffset | null;
		swipeBackZone?: number | null;
		dismissEdge?: DragEdge;
		lifecycleListeners: StackRendererEntry['lifecycleListeners'];
		stackIndex: number;
		entryIndex: number;
		isTop: boolean;
	} = $props();

	const parentBackScope = getSystemBackScope();
	setSystemBackScope({
		get active() {
			return isTop && parentBackScope.active;
		}
	});

	setStackEntryCtx({
		get dismissible() {
			return dismissible;
		},
		set dismissible(v) {
			dismissible = v;
		},
		get draggableEl() {
			return draggableEl;
		},
		set draggableEl(v) {
			draggableEl = v;
		},
		get dragOffset() {
			return dragOffset;
		},
		set dragOffset(v) {
			dragOffset = v;
		},
		get swipeBackZone() {
			return swipeBackZone;
		},
		set swipeBackZone(v) {
			swipeBackZone = v;
		},
		get dismissEdge() {
			return dismissEdge;
		},
		set dismissEdge(v) {
			dismissEdge = v;
		},
		get stackIndex() {
			return stackIndex;
		},
		get entryIndex() {
			return entryIndex;
		},
		get offset() {
			return entryIndex - stackIndex;
		},
		useLifecycleListener(lifecyclePhase, listener) {
			lifecycleListeners = {
				...lifecycleListeners,
				[lifecyclePhase]: [...(lifecycleListeners[lifecyclePhase] ?? []), listener]
			};
			onDestroy(() => {
				lifecycleListeners = {
					...lifecycleListeners,
					[lifecyclePhase]: (lifecycleListeners[lifecyclePhase] ?? []).filter((l) => l !== listener)
				};
			});
		}
	});
</script>

<Component {...props} />
