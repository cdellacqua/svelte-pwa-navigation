import { getContext, setContext, type Component } from 'svelte';

const OVERLAY_CTX = Symbol('OverlayCtx');
const OVERLAY_ENTRY_CTX = Symbol('OverlayEntryCtx');

export type OverlayOptions = {
	dismissible?: boolean;
	animated?: boolean;
};

export type OverlayCloseOptions = {
	animated?: boolean;
};

export type Dismissed = {
	kind: 'dismissed';
};

export type Done<T> = {
	kind: 'done';
	value: T;
};

export type Dismissible<T> = Dismissed | Done<T>;

export type OverlayCtx = {
	present<TResult, T extends Record<string, unknown>>(
		component: Component<
			T & {
				done(v: TResult, options?: OverlayCloseOptions): void;
				dismiss(options?: OverlayCloseOptions): void;
			}
		>,
		props: T,
		options?: OverlayOptions
	): Promise<Dismissible<TResult>>;
	readonly stackIndex: number;
	/** How much of the host's bottom the on-screen keyboard covers, in pixels. */
	readonly keyboardInset: number;
};

export function setOverlayCtx(ctx: OverlayCtx): OverlayCtx {
	setContext(OVERLAY_CTX, ctx);
	return ctx;
}

export function getOverlayCtx(): OverlayCtx {
	const ctx = getContext<OverlayCtx | undefined>(OVERLAY_CTX);
	if (!ctx) {
		throw new Error('missing overlay context');
	}

	return ctx;
}

export type OverlayEntryCtx = {
	dismiss(options?: OverlayCloseOptions): void;
};

export function setOverlayEntryCtx(ctx: OverlayEntryCtx): OverlayEntryCtx {
	setContext(OVERLAY_ENTRY_CTX, ctx);
	return ctx;
}

export function getOverlayEntryCtx(): OverlayEntryCtx {
	const ctx = getContext<OverlayEntryCtx | undefined>(OVERLAY_ENTRY_CTX);
	if (!ctx) {
		throw new Error('missing overlay entry context');
	}

	return ctx;
}
