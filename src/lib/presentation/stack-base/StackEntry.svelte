<script lang="ts">
	import { onDestroy, type Component as SvelteComponent } from 'svelte';
	import type { DragEdge } from '../../gestures/index.js';
	import { setStackEntryCtx, type DragTravel } from './context.ts';
	import { getSystemBackScope, setSystemBackScope } from '../system-back/context.ts';
	import type { StackRendererEntry } from './stack-renderer.ts';
	let {
		Component,
		props = {},
		dismissible = $bindable(),
		draggableEl = $bindable(),
		dragTravel = $bindable(null),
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
		dragTravel?: DragTravel | null;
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
		get dragTravel() {
			return dragTravel;
		},
		set dragTravel(v) {
			dragTravel = v;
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
