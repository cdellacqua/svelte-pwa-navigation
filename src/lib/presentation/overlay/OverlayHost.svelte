<script module lang="ts">
	const SHEET_GESTURE_DECISION_THRESHOLD = 10;
	const SHEET_SCROLL_TOLERANCE = 2;
	const SHEET_DISMISS_DISTANCE = 120;
	const SHEET_DISMISS_VELOCITY = 900;
	// Smaller differences come from browser toolbars rather than an on-screen keyboard.
	const KEYBOARD_MIN_HEIGHT = 120;
	// Longer than the keyboard takes to open or close, after which the browser has reported its size.
	const KEYBOARD_SETTLE_DELAY = 1000;
	const NON_TEXT_INPUTS = new Set([
		'button',
		'checkbox',
		'color',
		'file',
		'hidden',
		'image',
		'radio',
		'range',
		'reset',
		'submit'
	]);
</script>

<script lang="ts">
	import { useDraggable, type DragEdge, type Vec2D } from '$lib/gestures/draggable.svelte.js';
	import { clamp } from '$lib/math/clamp.js';
	import { noop } from '$lib/runtime/noop.js';
	import { makeSpringStore } from '@universal-stores/spring';
	import { tick, untrack, type Component, type Snippet } from 'svelte';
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
	import { EDGE_DIRECTION, towardsEdge } from './edge.ts';
	import type { Drag, StackCtx } from '../stack-base/context.ts';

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
	// Where the keyboard ends, as measured: the sheets get there with a spring, as the keyboard
	// comes up all at once, or in steps as the browser's bars change too.
	let keyboardInset = $state(0);
	const shownInset = makeSpringStore(0, {
		stiffness: 512,
		damping: 48,
		precision: 0.5
	});

	$effect(() => {
		shownInset.target$.set(keyboardInset);
		if (entries.length === 0) {
			void shownInset.skip().catch(noop);
		}
	});

	const stackIndexTarget = stackIndex.target$;
	// The top entry is being dismissed or dragged.
	const topEntryLeaving = $derived($stackIndexTarget < entries.length - 1);

	// Where the keyboard ended the last time it was up, for a viewport as wide.
	let lastKeyboard: { width: number; inset: number } | null = null;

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

		// Where the keyboard ends, or 0 if there's none.
		const measure = (): number => {
			// Multiplying by the scale cancels out pinch zoom.
			const visibleHeight = viewport.height * viewport.scale;
			const covered = document.documentElement.clientHeight - visibleHeight;
			if (covered <= KEYBOARD_MIN_HEIGHT) {
				return 0;
			}
			// Adding scrollY keeps the result stable when revealing the input scrolls the document.
			const hostBottom = host.getBoundingClientRect().bottom + window.scrollY;
			// The host may end above the layout viewport's bottom edge, or below it (e.g. `100lvh`).
			return Math.max(0, hostBottom - visibleHeight);
		};

		const apply = (nextInset: number) => {
			if (nextInset > 0) {
				lastKeyboard = { width: window.innerWidth, inset: nextInset };
			}
			const grew = nextInset > untrack(() => keyboardInset);
			keyboardInset = nextInset;
			if (grew) {
				void tick()
					.then(() => Promise.all([stackIndex.idle(), shownInset.idle()]))
					.then(revealFocused, noop);
			}
		};

		// The browser reveals a focused field before the keyboard is up, against the sheet's old
		// size: once the sheet has shrunk, the field may be below its new bottom edge.
		// Not before the sheet is in place: a field focused as it opens is still on its way in, and
		// the browser would pan the whole page to center it, leaving the sheet too high once it stops.
		const revealFocused = () => {
			const focused = document.activeElement;
			if (focused instanceof HTMLElement && focused !== host && host.contains(focused)) {
				// Centering also keeps it clear of sticky headers and footers. Smoothly: the browser
				// may have panned the page already, and would jump back.
				focused.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
			}
		};

		// iOS reports the keyboard's size only once it has finished moving: the sheets would follow
		// it late. They move as soon as a field gets or loses the focus instead, to where the keyboard
		// ended the last time, and until it has surely finished, sizes that say otherwise are stale.
		let expected: 'open' | 'closed' | null = null;
		let settling: ReturnType<typeof setTimeout> | undefined;
		const expect = (keyboard: 'open' | 'closed', inset: number) => {
			expected = keyboard;
			apply(inset);
			clearTimeout(settling);
			// Also in case it doesn't move after all, e.g. with a hardware keyboard.
			settling = setTimeout(() => {
				expected = null;
				apply(measure());
			}, KEYBOARD_SETTLE_DELAY);
		};

		const onresize = () => {
			const inset = measure();
			if ((expected === 'open' && inset === 0) || (expected === 'closed' && inset > 0)) {
				return;
			}
			apply(inset);
		};

		const expectOpen = () => {
			const last = lastKeyboard;
			// Rotating changes the keyboard.
			if (last?.width === window.innerWidth) {
				expect('open', last.inset);
			}
		};

		const onfocusin = (event: FocusEvent) => {
			if (
				isTextField(event.target) &&
				(untrack(() => keyboardInset) === 0 || expected === 'closed')
			) {
				expectOpen();
			}
		};

		const onfocusout = (event: FocusEvent) => {
			if (
				!isTextField(event.relatedTarget) &&
				(untrack(() => keyboardInset) > 0 || expected === 'open')
			) {
				expect('closed', 0);
			}
		};

		// A field that takes the focus as its sheet opens gets it before this runs.
		const inset = measure();
		const focused = document.activeElement;
		if (inset === 0 && isTextField(focused) && host.contains(focused)) {
			expectOpen();
		} else {
			apply(inset);
		}
		viewport.addEventListener('resize', onresize);
		host.addEventListener('focusin', onfocusin);
		host.addEventListener('focusout', onfocusout);
		return () => {
			clearTimeout(settling);
			viewport.removeEventListener('resize', onresize);
			host.removeEventListener('focusin', onfocusin);
			host.removeEventListener('focusout', onfocusout);
		};
	});

	/** Whether focusing `target` shows the on-screen keyboard. */
	function isTextField(target: EventTarget | null): boolean {
		if (target instanceof HTMLTextAreaElement) {
			return true;
		}
		if (target instanceof HTMLInputElement) {
			return !NON_TEXT_INPUTS.has(target.type);
		}
		return target instanceof HTMLElement && target.isContentEditable;
	}

	const dismissEdge = $derived(topEntry?.dismissEdge ?? 'bottom');

	// Where the pointer landed on the top entry, measured once the drag is under way.
	let grab: Vec2D | null = null;

	function dragDistance(coords: Vec2D, initialCoords: Vec2D): number {
		const distance = towardsEdge(dismissEdge, coords) - towardsEdge(dismissEdge, initialCoords);
		return Math.max(0, distance - SHEET_GESTURE_DECISION_THRESHOLD);
	}

	function measureDrag(coords: Vec2D, initialCoords: Vec2D): Drag {
		const el = topEntry?.draggableEl;
		if (!grab) {
			const rect = el?.getBoundingClientRect();
			grab = { x: initialCoords.x - (rect?.left ?? 0), y: initialCoords.y - (rect?.top ?? 0) };
		}
		return {
			distance: dragDistance(coords, initialCoords),
			grab,
			size: { width: el?.offsetWidth ?? 0, height: el?.offsetHeight ?? 0 }
		};
	}

	// See `SheetSurfaceEffect.dragOffset`. By default the entry leaves the host over its size towards
	// the edge, plus the keyboard's for a bottom sheet, as with `sheetSlide`.
	function dragTarget(drag: Drag): number {
		const length =
			(EDGE_DIRECTION[dismissEdge].axis === 'y' ? drag.size.height : drag.size.width) +
			(dismissEdge === 'bottom' ? $shownInset : 0);
		const offset = topEntry?.dragOffset?.(drag) ?? drag.distance / Math.max(length, 1);
		return entries.length - 1 - clamp(Number.isFinite(offset) ? offset : 0, 0, 1);
	}

	function animateSnapBack(): void {
		stackIndex.target$.set(entries.length - 1);
	}

	// Not a method of the object below: svelte-check can't parse generic ones.
	function present<TResult, T extends Record<string, unknown>>(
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
	}

	setOverlayCtx({
		present,
		get stackIndex() {
			return $stackIndex;
		},
		get keyboardInset() {
			return $shownInset;
		}
	});

	const { dragging } = useDraggable({
		disabled: () => !topEntry || !topEntry.dismissible,
		draggableEl: () => topEntry?.draggableEl,
		axisThreshold: SHEET_GESTURE_DECISION_THRESHOLD,
		filter({ translation, direction, initialTarget }) {
			return (
				direction === EDGE_DIRECTION[dismissEdge].axis &&
				towardsEdge(dismissEdge, translation) > 0 &&
				canDragTowards(dismissEdge, initialTarget)
			);
		},
		onDragStart() {
			grab = null;
			void stackIndex.skip().catch(noop);
		},
		onDragMove({ coords, initialCoords }) {
			stackIndex.target$.set(dragTarget(measureDrag(coords, initialCoords)));
		},
		onDragEnd({ coords, initialCoords, velocity }) {
			const offset = dragDistance(coords, initialCoords);

			if (
				offset >= SHEET_DISMISS_DISTANCE ||
				towardsEdge(dismissEdge, velocity) >= SHEET_DISMISS_VELOCITY
			) {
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

	// How far the element can still scroll, revealing content, when dragged towards the edge.
	function scrollRoom(el: HTMLElement, edge: DragEdge): number {
		const { axis, sign } = EDGE_DIRECTION[edge];
		const position = axis === 'y' ? el.scrollTop : el.scrollLeft;
		// Elements that don't scroll are at zero, which is also the start of those that do.
		if (edge === 'bottom') {
			return position;
		}

		const style = getComputedStyle(el);
		if (!/auto|scroll/.test(axis === 'y' ? style.overflowY : style.overflowX)) {
			return 0;
		}

		const range =
			axis === 'y' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
		// Right-to-left elements scroll from `-range` to zero.
		const min = axis === 'x' && style.direction === 'rtl' ? -range : 0;
		return sign === 1 ? position - min : min + range - position;
	}

	// Dragging sideways in these moves the caret, the text or the thumb of a range.
	function usesHorizontalDrag(el: HTMLElement): boolean {
		return (
			el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el.isContentEditable
		);
	}

	function canDragTowards(edge: DragEdge, initialTarget: EventTarget | null): boolean {
		const surfaceEl = topEntry?.draggableEl ?? null;
		if (!surfaceEl || !(initialTarget instanceof Node) || !surfaceEl.contains(initialTarget)) {
			return false;
		}

		let currentNode: Node | null = initialTarget;
		while (currentNode) {
			if (currentNode instanceof HTMLElement) {
				if (scrollRoom(currentNode, edge) > SHEET_SCROLL_TOLERANCE) {
					return false;
				}

				if (EDGE_DIRECTION[edge].axis === 'x' && usesHorizontalDrag(currentNode)) {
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
	style:--overlay-keyboard-inset={`${$shownInset}px`}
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
