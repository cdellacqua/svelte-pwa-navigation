<script lang="ts" generics="TResult,T extends Record<string, unknown>">
	import type { Component } from 'svelte';
	import { getStackEntryCtx } from '../stack-base/context.ts';
	import {
		setOverlayEntryCtx,
		type Dismissible,
		type OverlayCloseOptions
	} from './context.ts';

	let {
		Presented,
		props,
		done,
		dismiss,
		resolve
	}: {
		Presented: Component<
			T & {
				done(v: TResult, options?: OverlayCloseOptions): void;
				dismiss(options?: OverlayCloseOptions): void;
			}
		>;
		props: T;
		done(v: TResult, options?: OverlayCloseOptions): void;
		dismiss(options?: OverlayCloseOptions): void;
		resolve(v: Dismissible<TResult>): void;
	} = $props();

	const entryCtx = getStackEntryCtx();

	setOverlayEntryCtx({
		dismiss: (options) => dismiss(options)
	});

	entryCtx.useLifecycleListener('beforeExit', (returnValue) => {
		if (returnValue == null) {
			resolve({ kind: 'dismissed' } satisfies Dismissible<TResult>);
		} else {
			resolve(returnValue as Dismissible<TResult>);
		}
	});
</script>

<Presented {...props} {done} {dismiss} />
