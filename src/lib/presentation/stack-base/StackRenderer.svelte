<script lang="ts" generics="T extends Record<string, unknown>">
	import StackEntry from './StackEntry.svelte';
	import { useEventListener } from '../../svelte-extra/use-event-listener.svelte.js';
	import { type SpringStore } from '@universal-stores/spring';
	import type { HTMLAttributes } from 'svelte/elements';
	import {
		focusElement,
		getFocusedElement,
		trapFocusIn,
		type StackRendererEntry
	} from './stack-renderer.js';
	import { tick, type Component, type Snippet } from 'svelte';
	import {
		setStackCtx,
		type StackCtx,
		type StackPopOptions,
		type StackPushOptions
	} from './context.js';
	import { makeTaskQueue } from '$lib/runtime/task-queue.js';
	import { getSystemBackScope } from '../system-back/context.js';
	import { registerSystemBackHandler } from '../system-back/system-back.js';
	import { noop } from '$lib/runtime/noop.js';
	import { noexcept } from '$lib/runtime/noexcept.js';

	let {
		keyboardDismissFilter,
		topEntry = $bindable(),
		stackIndex,
		entries = $bindable(),
		entryPoint,
		entryPointProps,
		dragging,
		systemBack = true,
		...forward
	}: {
		keyboardDismissFilter: (e: KeyboardEvent) => boolean;
		topEntry: StackRendererEntry | null;
		stackIndex: SpringStore<number>;
		dragging: boolean;
		systemBack?: boolean;
		entries: Array<StackRendererEntry>;
		children?: Snippet;
		entryPoint?: Component<T>;
		entryPointProps?: T;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	let entryId = 0;

	// svelte-ignore state_referenced_locally
	entries = entryPoint && entryPointProps ? [makeStackEntry(entryPoint, entryPointProps)] : [];
	// svelte-ignore state_referenced_locally
	const stackIndexTarget = stackIndex.target$;

	// $inspect($stackIndex)
	let viewportEl = $state<HTMLDivElement | null>(null);

	topEntry = entries.at(-1) ?? null;
	$effect.pre(() => {
		topEntry = entries.at(-1) ?? null;
	});

	function handleKeydown(e: KeyboardEvent): void {
		if (topEntry?.layerEl && trapFocusIn(topEntry.layerEl, e)) {
			return;
		}

		if (!keyboardDismissFilter(e)) {
			return;
		}

		e.preventDefault();
		e.stopPropagation();
		pop();
	}

	useEventListener(
		() => viewportEl,
		'keydown',
		() => handleKeydown,
		undefined,
		() => !canPop
	);

	const taskQueue = makeTaskQueue();

	function makeStackEntry<T extends Record<string, unknown>>(
		component: Component<T>,
		props: T,
		options?: StackPushOptions
	): StackRendererEntry {
		return {
			id: entryId++,
			layerEl: null,
			dismissible: options?.dismissible ?? true,
			draggableEl: null,
			dragOffset: null,
			swipeBackZone: null,
			dismissEdge: 'bottom',
			component: component as StackRendererEntry['component'],
			props,
			lifecycleListeners: {},
			previouslyFocusedElement: getFocusedElement()
		};
	}

	function focusEntry(entry: StackRendererEntry | null | undefined): void {
		focusElement(entry?.layerEl);
	}

	function invokeListeners(listeners: Array<() => void> | undefined): void {
		for (const listener of listeners?.slice() ?? []) {
			noexcept(listener);
		}
	}

	function invokePushLifecycle(
		enteringEntries: Array<StackRendererEntry>,
		phase: 'before' | 'after'
	): void {
		for (let i = 0; i < enteringEntries.length; i++) {
			const pausedEntry = entries.at(-1 - enteringEntries.length + i);
			const enteringEntry = enteringEntries[i];

			invokeListeners(pausedEntry?.lifecycleListeners[`${phase}Pause`]);
			invokeListeners(enteringEntry.lifecycleListeners[`${phase}Enter`]);
		}
	}

	function laggedStackIndex(currentIndex: number, entryIndex: number): number {
		if (entryPoint !== undefined && entryIndex === 0) {
			// entryPoint is always visible
			return currentIndex;
		}

		const min = entryIndex - 1;
		const target = entries.length - 1;
		const lagRatio = 0.2;

		if (currentIndex <= min) {
			return min;
		}

		if (target <= min) {
			return entryIndex;
		}

		if (currentIndex >= target) {
			return entryIndex;
		}

		const normalized = (currentIndex - min) / (target - min);
		return min + normalized - normalized * (1 - normalized) * lagRatio;
	}

	async function settlePop(options?: StackPopOptions): Promise<void> {
		if (options?.animated === false) {
			await stackIndex.skip(entries.length - 2);
			return;
		}

		stackIndex.target$.set(entries.length - 2);
		await stackIndex.idle();
	}

	export const push: StackCtx['push'] = (component, props, options) => {
		const entry = makeStackEntry(component, props, options);
		taskQueue
			.enqueue(async () => {
				await tick();
				if (options?.animated === false) {
					await stackIndex.skip(entries.length);
				}
				entries.push(entry);
				await tick();
				focusEntry(entries.at(-1));
				invokePushLifecycle([entry], 'before');
				if (options?.animated !== false) {
					stackIndex.target$.set(entries.length - 1);
					await stackIndex.idle();
				}
				invokePushLifecycle([entry], 'after');
			})
			.catch(noop);
		return entry;
	};

	let pushingMany = $state(false);
	const pushMany: StackCtx['pushMany'] = (componentAndPropsPairs, options) => {
		if (componentAndPropsPairs.length === 0) {
			return;
		}

		taskQueue
			.enqueue(async () => {
				await tick();
				const enteringEntries: Array<StackRendererEntry> = [];

				if (options?.animated === false) {
					await stackIndex.skip(entries.length - 1 + enteringEntries.length);
				}

				for (const [component, props] of componentAndPropsPairs) {
					const entry = makeStackEntry(component, props, options);
					enteringEntries.push(entry);
					entries.push(entry);
				}

				await tick();
				focusEntry(entries.at(-1));
				invokePushLifecycle(enteringEntries, 'before');
				pushingMany = true;
				if (options?.animated !== false) {
					stackIndex.target$.set(entries.length - 1);
					await stackIndex.idle();
				}
				pushingMany = false;
				invokePushLifecycle(enteringEntries, 'after');
			})
			.catch(noop);
	};

	const canPop = $derived(entries.length > (entryPoint !== undefined ? 1 : 0));

	function enqueuePop(
		shouldPop: () => boolean,
		returnValue?: unknown,
		options?: StackPopOptions
	): void {
		taskQueue
			.enqueue(async () => {
				if (!canPop || !shouldPop()) {
					return;
				}
				await tick();
				const exitingEntry = entries.at(-1);
				const resumingEntry = entries.at(-2);
				const previouslyFocusedElement = exitingEntry?.previouslyFocusedElement;

				for (const listener of exitingEntry?.lifecycleListeners['beforeExit']?.slice() ?? []) {
					noexcept(() => listener(returnValue));
				}
				for (const listener of resumingEntry?.lifecycleListeners['beforeResume']?.slice() ?? []) {
					noexcept(() => listener(returnValue));
				}
				await settlePop(options);
				for (const listener of exitingEntry?.lifecycleListeners['afterExit']?.slice() ?? []) {
					noexcept(() => listener(returnValue));
				}
				for (const listener of resumingEntry?.lifecycleListeners['afterResume']?.slice() ?? []) {
					noexcept(() => listener(returnValue));
				}
				entries.pop();
				await tick();
				focusElement(previouslyFocusedElement);
			})
			.catch(noop);
	}

	export function pop(returnValue?: unknown, options?: StackPopOptions): void {
		enqueuePop(() => true, returnValue, options);
	}

	const backScope = getSystemBackScope();
	const handlesSystemBack = $derived(systemBack && canPop && backScope.active);
	$effect(() => {
		if (!handlesSystemBack || !viewportEl) {
			return;
		}

		return registerSystemBackHandler({
			el: viewportEl,
			// A non-dismissible entry still consumes the press, instead of exposing what's beneath it.
			// It's checked once the pop runs, because the entry on top may change while queued.
			onBack: () => enqueuePop(() => entries.at(-1)?.dismissible ?? false)
		});
	});

	let didFocusInitialEntry = false;
	$effect(() => {
		if (didFocusInitialEntry || entryPoint === undefined) {
			return;
		}

		const initialEntry = entries.at(-1);
		if (!initialEntry?.layerEl) {
			return;
		}

		focusEntry(initialEntry);
		didFocusInitialEntry = true;
	});

	setStackCtx({
		pop,
		push,
		pushMany
	});
</script>

<div
	bind:this={viewportEl}
	{...forward}
	class:stack-renderer__viewport={true}
	aria-hidden={entries.length === 0}
>
	{#each entries as entry, entryIndex (entry.id)}
		{@const isTop = entry.id === topEntry?.id}
		{@const Component = entry.component}
		<div
			bind:this={entry.layerEl}
			class="stack-renderer__layer"
			aria-live={isTop ? 'polite' : undefined}
			aria-hidden={!isTop}
			inert={!isTop}
			tabindex="-1"
		>
			<StackEntry
				{Component}
				props={entry.props}
				stackIndex={dragging
					? $stackIndexTarget
					: pushingMany && entryIndex !== entries.length - 1
						? laggedStackIndex($stackIndex, entryIndex)
						: $stackIndex}
				{entryIndex}
				{isTop}
				bind:dismissible={entry.dismissible}
				bind:draggableEl={entry.draggableEl}
				bind:dragOffset={entry.dragOffset}
				bind:swipeBackZone={entry.swipeBackZone}
				bind:dismissEdge={entry.dismissEdge}
				bind:lifecycleListeners={entry.lifecycleListeners}
			/>
		</div>
	{/each}
</div>

<style>
	.stack-renderer__viewport {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
		overflow: hidden;
	}

	.stack-renderer__layer {
		position: absolute;
		inset: 0;
		display: grid;
		align-items: stretch;
		justify-items: stretch;
		pointer-events: none;
		overflow: hidden;
	}

	[tabindex='-1']:focus {
		outline: none;
	}

	.stack-renderer__viewport :global(*),
	.stack-renderer__viewport :global(*::before),
	.stack-renderer__viewport :global(*::after) {
		box-sizing: border-box;
	}
</style>
