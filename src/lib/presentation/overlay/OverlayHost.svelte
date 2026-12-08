<script module lang="ts">
	const SHEET_GESTURE_DECISION_THRESHOLD = 10;
	const SHEET_SCROLL_TOP_TOLERANCE = 2;
	const SHEET_DISMISS_DISTANCE = 120;
	const SHEET_DISMISS_VELOCITY = 900;
	// Smaller differences come from browser toolbars rather than an on-screen keyboard.
	const KEYBOARD_MIN_HEIGHT = 120;
</script>

<script lang="ts">
	import { useDraggable } from '$lib/gestures/draggable.svelte.js';
	import { clamp } from '$lib/math/clamp.js';
	import { noop } from '$lib/runtime/noop.js';
	import { makeSpringStore } from '@universal-stores/spring';
	import type { Component, Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import StackRenderer from '../stack-base/StackRenderer.svelte';
	import type { StackRendererEntry } from '../stack-base/stack-renderer.ts';
	import PresentedOverlay from './PresentedOverlay.svelte';
	import {
		type OverlayCloseOptions,
		type OverlayOptions,
		setOverlayCtx,
		type Dismissible
	} from './context.ts';
	import type { StackCtx } from '../stack-base/context.ts';

	type OverlayRenderState = {
		stackIndex: number;
	};

	let {
		children,
		systemBack = true,
		...forward
	}: {
		children?: Snippet<[OverlayRenderState]>;
		/** Whether Android's back button/gesture dismisses the top overlay, where `CloseWatcher` is supported. Defaults to `true`. */
		systemBack?: boolean;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	let entries = $state<Array<StackRendererEntry>>([]);
	let topEntry = $state<StackRendererEntry | null>(null);
	let stackIndex = makeSpringStore(-1, {
		stiffness: 512,
		damping: 48,
		precision: 0.01
	});

	let stackRenderer = $state<{
		pop: StackCtx['pop'];
		push: StackCtx['push'];
	}>(null!);

	let hostEl = $state<HTMLElement | null>(null);
	let keyboardInset = $state(0);

	const stackIndexTarget = stackIndex.target$;
	// The top entry is being dismissed or dragged.
	const topEntryLeaving = $derived($stackIndexTarget < entries.length - 1);

	// Only `resize` is observed: following the visual viewport's scroll or offset
	// would make sheets chase the browser's own panning.
	$effect(() => {
		const viewport = window.visualViewport;
		const host = hostEl;
		if (!viewport || !host || entries.length === 0) {
			keyboardInset = 0;
			return;
		}

		// Dismissing a sheet often hides the keyboard too: reacting to that would make the sheet jump
		// mid-animation, so the inset stays as it is until the entry is gone or back in place.
		if (topEntryLeaving) {
			return;
		}

		const update = () => {
			// Multiplying by the scale cancels out pinch zoom.
			const visibleHeight = viewport.height * viewport.scale;
			const covered = document.documentElement.clientHeight - visibleHeight;
			if (covered <= KEYBOARD_MIN_HEIGHT) {
				keyboardInset = 0;
				return;
			}

			// Adding scrollY keeps the result stable when revealing the input scrolls the document.
			const hostBottom = host.getBoundingClientRect().bottom + window.scrollY;
			// The host may end above the layout viewport's bottom edge, or below it (e.g. `100lvh`).
			keyboardInset = Math.max(0, hostBottom - visibleHeight);
		};

		update();
		viewport.addEventListener('resize', update);
		return () => viewport.removeEventListener('resize', update);
	});

	// How far the top entry travels to leave the host, see SheetSurface's transform.
	function topEntryTravel(): number {
		return Math.max((topEntry?.draggableEl?.offsetHeight ?? 0) + keyboardInset, 1);
	}

	function dragOffset(coords: { y: number }, initialCoords: { y: number }): number {
		return Math.max(0, coords.y - initialCoords.y - SHEET_GESTURE_DECISION_THRESHOLD);
	}

	function dragTarget(offset: number): number {
		return clamp(
			entries.length - 1 - offset / topEntryTravel(),
			entries.length - 2,
			entries.length - 1
		);
	}

	function animateSnapBack(): void {
		stackIndex.target$.set(entries.length - 1);
	}

	setOverlayCtx({
		present<TResult, T extends Record<string, unknown>>(
			component: Component<
				T & {
					done(v: TResult, options?: OverlayCloseOptions): void;
					dismiss(options?: OverlayCloseOptions): void;
				}
			>,
			props: T,
			options?: OverlayOptions
		) {
			return new Promise<Dismissible<TResult>>((resolve) => {
				let didRequestClose = false;

				function closeOnce(
					returnValue?: Dismissible<TResult>,
					closeOptions?: OverlayCloseOptions
				): void {
					if (didRequestClose) {
						return;
					}

					didRequestClose = true;
					stackRenderer.pop(returnValue, closeOptions);
				}

				stackRenderer.push(
					PresentedOverlay<TResult, T>,
					{
						Presented: component,
						props,
						done(value, closeOptions) {
							closeOnce({ kind: 'done', value } satisfies Dismissible<TResult>, closeOptions);
						},
						dismiss(closeOptions) {
							closeOnce(undefined, closeOptions);
						},
						resolve
					},
					{
						animated: options?.animated,
						dismissible: options?.dismissible
					}
				);
			});
		},
		get stackIndex() {
			return $stackIndex;
		}
	});

	const { dragging } = useDraggable({
		disabled: () => !topEntry || !topEntry.dismissible,
		draggableEl: () => topEntry?.draggableEl,
		axis: 'y',
		axisThreshold: SHEET_GESTURE_DECISION_THRESHOLD,
		filter({ translation, initialTarget }) {
			if (translation.y <= 0 || !topEntry || !topEntry?.draggableEl) {
				return false;
			}

			return isSurfaceScrolledToTop(initialTarget);
		},
		onDragStart() {
			void stackIndex.skip().catch(noop);
		},
		onDragMove({ coords, initialCoords }) {
			stackIndex.target$.set(dragTarget(dragOffset(coords, initialCoords)));
		},
		onDragEnd({ coords, initialCoords, velocity }) {
			const offset = dragOffset(coords, initialCoords);

			if (offset >= SHEET_DISMISS_DISTANCE || velocity.y >= SHEET_DISMISS_VELOCITY) {
				stackIndex.skip().then(() => {
					stackRenderer.pop();
				}, noop);
				return;
			}

			stackIndex.skip().then(() => {
				animateSnapBack();
			}, noop);
		}
	});

	function isSurfaceScrolledToTop(initialTarget: EventTarget | null): boolean {
		const surfaceEl = topEntry?.draggableEl ?? null;
		if (!surfaceEl || !(initialTarget instanceof Node) || !surfaceEl.contains(initialTarget)) {
			return false;
		}

		let currentNode: Node | null = initialTarget;
		while (currentNode) {
			if (currentNode instanceof HTMLElement) {
				if (currentNode.scrollTop > SHEET_SCROLL_TOP_TOLERANCE) {
					return false;
				}

				if (currentNode === surfaceEl) {
					return true;
				}
			}

			currentNode = currentNode.parentNode;
		}

		return false;
	}
</script>

{@render children?.({ stackIndex: $stackIndex })}

<!-- The inset is written even when zero so that a nested host doesn't inherit the outer one's. -->
<div
	bind:this={hostEl}
	{...forward}
	class:overlay-host={true}
	style:--overlay-keyboard-inset={`${keyboardInset}px`}
>
	<StackRenderer
		bind:this={stackRenderer}
		{stackIndex}
		dragging={dragging()}
		bind:topEntry
		bind:entries
		{systemBack}
		keyboardDismissFilter={(event) =>
			event.key === 'Escape' && topEntry != null && topEntry.dismissible}
	/>
</div>

<style>
	.overlay-host {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
</style>
