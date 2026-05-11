import { useEventListener } from '$lib/svelte-extra/use-event-listener.svelte.js';

export type Vec2D = {
	x: number;
	y: number;
};

type NativeEventData = { preventDefault(): void; stopPropagation(): void; cancelable: boolean };

export type DraggableStateMap = {
	idle: {
		initialCoords?: undefined;
		initialTarget?: undefined;
		touchId?: undefined;
	};
	pending: {
		initialCoords: Vec2D;
		initialTarget: EventTarget | null;
		touchId: number;
	};
	dragging: {
		initialCoords: Vec2D;
		initialTarget: EventTarget | null;
		touchId: number;
	};
};

export type DraggableStateType = keyof DraggableStateMap;
export type DraggableEventPhase = 'begin' | 'running' | 'end';
export type DraggableAxis = 'x' | 'y' | 'both';
export type DragEdge = 'left' | 'right' | 'top' | 'bottom';
export type DragEdgeHotZone = {
	edge: DragEdge;
	size: number;
};

type DraggableState = {
	[K in keyof DraggableStateMap]: { type: K } & DraggableStateMap[K];
}[keyof DraggableStateMap];

type DragModifierPredicate =
	| boolean
	| ((params: { initialCoords: Vec2D; coords: Vec2D; phase: DraggableEventPhase }) => boolean);

type DragCallbackParams = {
	initialCoords: Vec2D;
	coords: Vec2D;
	velocity: Vec2D;
	initialTarget: EventTarget | null;
};

type DragDirection = 'undetermined' | 'x' | 'y';

export type UseDraggableParams = {
	onDragEnd?(params: DragCallbackParams): void;
	onDragMove?(params: DragCallbackParams): void;
	onDragStart?(params: { initialCoords: Vec2D; initialTarget: EventTarget | null }): void;
	filter?(params: {
		initialCoords: Vec2D;
		coords: Vec2D;
		translation: Vec2D;
		direction: DragDirection;
		initialTarget: EventTarget | null;
	}): boolean;
	disabled?(): boolean;
	preventDefault?: DragModifierPredicate;
	stopPropagation?: DragModifierPredicate;
	axis?: DraggableAxis;
	axisThreshold?: number;
	edgeHotZone?: DragEdgeHotZone;
	draggableEl(): HTMLElement | Window | Document | null | undefined;
};

export type UseDraggableResult = {
	dragging(): boolean;
	velocity(): Vec2D;
};

function maybeCall<TArgs extends object>(
	candidate: boolean | ((args: TArgs) => boolean),
	args: TArgs
): boolean {
	return typeof candidate === 'function' ? candidate(args) : candidate;
}

const Vec2DMath = {
	scale(factor: number, vec: Vec2D): Vec2D {
		return { x: vec.x * factor, y: vec.y * factor };
	},
	sub(a: Vec2D, b: Vec2D): Vec2D {
		return { x: a.x - b.x, y: a.y - b.y };
	}
};

function zeroVec(): Vec2D {
	return { x: 0, y: 0 };
}

function coordsFromTouch(touch: Touch): Vec2D {
	return { x: touch.clientX, y: touch.clientY };
}

function findTouchByIdentifier(touchList: TouchList, identifier: number): Touch | null {
	for (const touch of Array.from(touchList)) {
		if (touch.identifier === identifier) {
			return touch;
		}
	}

	return null;
}

function dominantDirection(translation: Vec2D, threshold: number): DragDirection {
	const absX = Math.abs(translation.x);
	const absY = Math.abs(translation.y);

	if (absX < threshold && absY < threshold) {
		return 'undetermined';
	}

	return absX >= absY ? 'x' : 'y';
}

function isAxisAllowed(direction: DragDirection, axis: DraggableAxis): boolean {
	if (axis === 'both' || direction === 'undetermined') {
		return true;
	}

	return direction === axis;
}

function draggableBounds(
	target: HTMLElement | Window | Document | null | undefined
): { left: number; right: number; top: number; bottom: number } | null {
	if (!target) {
		return null;
	}

	if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement) {
		const rect = target.getBoundingClientRect();
		return {
			left: rect.left,
			right: rect.right,
			top: rect.top,
			bottom: rect.bottom
		};
	}

	const root = document.documentElement;
	return {
		left: 0,
		right: root.clientWidth,
		top: 0,
		bottom: root.clientHeight
	};
}

function isWithinEdgeHotZone(
	coords: Vec2D,
	target: HTMLElement | Window | Document | null | undefined,
	edgeHotZone: DragEdgeHotZone | undefined
): boolean {
	if (!edgeHotZone) {
		return true;
	}

	const bounds = draggableBounds(target);
	if (!bounds) {
		return false;
	}

	switch (edgeHotZone.edge) {
		case 'left':
			return coords.x <= bounds.left + edgeHotZone.size;
		case 'right':
			return coords.x >= bounds.right - edgeHotZone.size;
		case 'top':
			return coords.y <= bounds.top + edgeHotZone.size;
		case 'bottom':
			return coords.y >= bounds.bottom - edgeHotZone.size;
	}
}

export function useDraggable({
	onDragEnd,
	onDragMove,
	onDragStart,
	filter,
	preventDefault = ({ phase }) => phase !== 'end',
	stopPropagation = ({ phase }) => phase !== 'end',
	disabled,
	axis = 'both',
	axisThreshold = 6,
	edgeHotZone,
	draggableEl
}: UseDraggableParams): UseDraggableResult {
	let state: DraggableState = { type: 'idle' };
	let prevTranslationData: { coords: Vec2D; timestamp: number } | null = null;
	let dragging = $state(false);
	let velocity = $state<Vec2D>(zeroVec());

	const recordTranslationSample = (coords: Vec2D) => {
		const now = performance.now();
		const previousTranslation = prevTranslationData;

		if (previousTranslation) {
			const elapsedSeconds = (now - previousTranslation.timestamp) / 1000;
			if (elapsedSeconds > 0) {
				velocity = Vec2DMath.scale(
					1 / elapsedSeconds,
					Vec2DMath.sub(coords, previousTranslation.coords)
				);
			}
		}

		prevTranslationData = { coords, timestamp: now };
	};

	const resetState = (dispatchDragEnd = true) => {
		if (dispatchDragEnd && state.type === 'dragging') {
			onDragEnd?.({
				coords: prevTranslationData?.coords ?? state.initialCoords,
				initialCoords: state.initialCoords,
				velocity,
				initialTarget: state.initialTarget
			});
		}

		state = { type: 'idle' };
		prevTranslationData = null;
		dragging = false;
		velocity = zeroVec();
	};

	const currentDraggableEl = () => draggableEl();

	const currentDragDocument = (): Document | null => {
		const draggableElValue = currentDraggableEl();
		if (!draggableElValue) {
			return null;
		}

		if (draggableElValue instanceof HTMLElement) {
			return draggableElValue.ownerDocument;
		}

		if (draggableElValue instanceof Document) {
			return draggableElValue;
		}

		return document;
	};

	const draggableDisabled = () => disabled?.() ?? false;
	const dragSubscriptionsDisabled = () => draggableDisabled() || !currentDraggableEl();
	const latestKnownCoords = (): Vec2D => {
		if (state.type === 'idle') {
			return zeroVec();
		}

		return prevTranslationData?.coords ?? state.initialCoords;
	};

	const handleEventModifiers = (
		e: NativeEventData,
		initialCoords: Vec2D,
		coords: Vec2D,
		phase: DraggableEventPhase
	) => {
		if (e.cancelable && maybeCall(preventDefault, { initialCoords, coords, phase })) {
			e.preventDefault();
		}
		if (maybeCall(stopPropagation, { initialCoords, coords, phase })) {
			e.stopPropagation();
		}
	};

	const handleEnd = (e: NativeEventData, getCoords: () => Vec2D) => {
		if (state.type === 'idle' || state.type === 'pending') {
			return;
		}

		const coords = getCoords();
		handleEventModifiers(e, state.initialCoords, coords, 'end');
		recordTranslationSample(coords);

		onDragEnd?.({
			coords,
			initialCoords: state.initialCoords,
			velocity,
			initialTarget: state.initialTarget
		});

		resetState(false);
	};

	const onTouchStart = (e: TouchEvent & NativeEventData) => {
		const touch = e.changedTouches[0];
		if (!touch) {
			return;
		}

		const coords = coordsFromTouch(touch);
		if (!isWithinEdgeHotZone(coords, draggableEl(), edgeHotZone)) {
			return;
		}

		velocity = zeroVec();
		state = {
			type: 'pending',
			initialCoords: coords,
			initialTarget: e.target,
			touchId: touch.identifier
		};
		prevTranslationData = { coords, timestamp: performance.now() };
	};

	const onTouchMove = (e: TouchEvent & NativeEventData) => {
		if (state.type === 'idle') {
			return;
		}

		const touch =
			findTouchByIdentifier(e.touches, state.touchId) ??
			findTouchByIdentifier(e.changedTouches, state.touchId);
		if (!touch) {
			return;
		}

		const coords = coordsFromTouch(touch);
		const translation = Vec2DMath.sub(coords, state.initialCoords);
		const direction = dominantDirection(translation, axisThreshold);

		if (state.type === 'pending') {
			if (direction === 'undetermined') {
				return;
			}

			if (!isAxisAllowed(direction, axis)) {
				resetState();
				return;
			}

			if (
				filter &&
				!filter({
					initialCoords: state.initialCoords,
					coords,
					translation,
					direction,
					initialTarget: state.initialTarget
				})
			) {
				resetState();
				return;
			}

			handleEventModifiers(e, state.initialCoords, coords, 'begin');
			state = {
				type: 'dragging',
				initialCoords: state.initialCoords,
				initialTarget: state.initialTarget,
				touchId: touch.identifier
			};
			prevTranslationData = { coords, timestamp: performance.now() };
			onDragStart?.({ initialCoords: state.initialCoords, initialTarget: state.initialTarget });
		}

		if (state.type !== 'dragging') {
			return;
		}

		recordTranslationSample(coords);
		handleEventModifiers(e, state.initialCoords, coords, 'running');
		dragging = true;
		onDragMove?.({
			coords,
			initialCoords: state.initialCoords,
			velocity,
			initialTarget: state.initialTarget
		});
	};

	const onTouchEnd = (e: TouchEvent & NativeEventData) => {
		if (state.type === 'idle') {
			return;
		}

		const touch = findTouchByIdentifier(e.changedTouches, state.touchId);
		if (!touch) {
			return;
		}

		handleEnd(e, () => coordsFromTouch(touch));
	};

	const onTouchCancel = (e: TouchEvent & NativeEventData) => {
		if (state.type === 'idle') {
			return;
		}

		const touch = findTouchByIdentifier(e.changedTouches, state.touchId);
		if (state.type === 'dragging') {
			handleEnd(e, () => (touch ? coordsFromTouch(touch) : latestKnownCoords()));
			return;
		}

		resetState();
	};

	const touchListenerOptions =
		preventDefault === false ? { passive: true, capture: true } : { passive: false, capture: true };

	$effect(() => {
		if (dragSubscriptionsDisabled()) {
			return;
		}

		return () => {
			resetState();
		};
	});

	useEventListener(
		currentDraggableEl,
		'touchstart',
		() => onTouchStart as EventListener,
		touchListenerOptions,
		dragSubscriptionsDisabled
	);

	useEventListener(
		currentDragDocument,
		'touchmove',
		() => onTouchMove as EventListener,
		touchListenerOptions,
		dragSubscriptionsDisabled
	);

	useEventListener(
		currentDragDocument,
		'touchend',
		() => onTouchEnd as EventListener,
		touchListenerOptions,
		dragSubscriptionsDisabled
	);

	useEventListener(
		currentDragDocument,
		'touchcancel',
		() => onTouchCancel as EventListener,
		touchListenerOptions,
		dragSubscriptionsDisabled
	);

	return {
		dragging: () => dragging,
		velocity: () => velocity
	};
}
