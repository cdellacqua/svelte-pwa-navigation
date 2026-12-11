import { getContext, setContext, type Component } from 'svelte';
import type { DragEdge } from '../../gestures/index.js';
import type { StackLifecyclePhaseMap } from './lifecycle.ts';
import type { StackRendererEntry } from './stack-renderer.ts';

const STACK_ENTRY_CTX = Symbol('StackEntryCtx');
const STACK_CTX = Symbol('StackCtx');

export type ComponentAndPropsPair<T extends Record<string, unknown>> = [
	component: Component<T>,
	props: T
];

/**
 * A component of any props, with props. A component's props are contravariant, so no narrower type
 * accepts components with required props: `MatchingPairs` checks each pair's props instead.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyComponentAndPropsPair = ComponentAndPropsPair<any>;

type PropsOf<C> = C extends Component<infer T> ? T : never;

/** The pairs, each with the props of its own component. */
export type MatchingPairs<Many extends readonly AnyComponentAndPropsPair[]> = {
	[K in keyof Many]: ComponentAndPropsPair<PropsOf<Many[K][0]>>;
};

export type StackPushOptions = {
	animated?: boolean;
	dismissible?: boolean;
};

export type StackPopOptions = {
	animated?: boolean;
};

export type StackCtx = {
	push<T extends Record<string, unknown>>(
		component: ComponentAndPropsPair<T>[0],
		props: ComponentAndPropsPair<T>[1],
		options?: StackPushOptions
	): StackRendererEntry;
	// `[]` makes `Many` a tuple, so that each pair is checked on its own.
	pushMany<Many extends [] | AnyComponentAndPropsPair[]>(
		params: Many & MatchingPairs<Many>,
		options?: StackPushOptions
	): void;
	pop(returnValue?: unknown, options?: StackPopOptions): void;
};

/** Maps a length, in pixels, to the distance a drag covers to move an entry from offset 0 to 1. */
export type DragTravel = (length: number) => number;

export type StackEntryCtx = {
	/** per entry since it's may be transformed when performing `pushMany` */
	readonly stackIndex: number;
	get dismissible(): boolean;
	set dismissible(v: boolean);
	get draggableEl(): HTMLElement | undefined | null;
	set draggableEl(v: HTMLElement | undefined | null);
	/**
	 * Given how far `draggableEl` is from having left, how far a drag moves it to leave, in pixels:
	 * the surface's effect's `travel`. The router uses the distance itself when it's `null`.
	 */
	get dragTravel(): DragTravel | null;
	set dragTravel(v: DragTravel | null);
	/** The edge towards which `draggableEl` is dragged to dismiss an overlay. Defaults to `bottom`. */
	get dismissEdge(): DragEdge;
	set dismissEdge(v: DragEdge);
	readonly entryIndex: number;
	/**
	 * `entryIndex - stackIndex`: 0 when the entry is the one shown, between 0 and 1 while it enters or
	 * leaves, and below 0 while entries above it cover it (-1 for one, -2 for two...).
	 */
	readonly offset: number;
	useLifecycleListener<K extends keyof StackLifecyclePhaseMap>(
		lifecyclePhase: K,
		listener: StackLifecyclePhaseMap[K]
	): void;
};

export function setStackEntryCtx(ctx: StackEntryCtx) {
	setContext(STACK_ENTRY_CTX, ctx);
}

export function getStackEntryCtx(): StackEntryCtx {
	const ctx = getContext<StackEntryCtx | undefined>(STACK_ENTRY_CTX);
	if (!ctx) {
		throw new Error('missing ctx');
	}

	return ctx;
}

export function setStackCtx(ctx: StackCtx) {
	setContext(STACK_CTX, ctx);
}

export function getStackCtx(): StackCtx {
	const ctx = getContext<StackCtx | undefined>(STACK_CTX);
	if (!ctx) {
		throw new Error('missing ctx');
	}

	return ctx;
}
