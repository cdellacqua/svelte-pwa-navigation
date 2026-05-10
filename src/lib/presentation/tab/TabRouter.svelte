<script
	lang="ts"
	generics="Tabs extends readonly [TabDefinition<string, Record<string, unknown>>, ...TabDefinition<string, Record<string, unknown>>[]]"
>
	import { useEventListener } from '$lib/svelte-extra/use-event-listener.svelte.js';
	import { focusElement, trapFocusIn } from '$lib/presentation/stack-base/stack-renderer.js';
	import { setTabCtx } from './context.js';
	import TabEntry from './TabEntry.svelte';
	import { makeSpringStore } from '@universal-stores/spring';
	import { tick, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { TabLifecyclePhaseMap } from './lifecycle.js';
	import { noexcept } from '$lib/runtime/noexcept.js';
	import { SvelteMap } from 'svelte/reactivity';
	import { type TabDefinition } from './definition.ts';

	type TabName = Tabs[number]['name'];
	type TabRouterRenderState = {
		tabIndex: number;
		goToTab(name: TabName): Promise<void>;
	};

	let {
		tabs,
		initialTabName,
		children,
		...forward
	}: {
		tabs: Tabs;
		initialTabName?: TabName;
		children?: Snippet<[TabRouterRenderState]>;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	function resolveTabIndex(name: TabName | undefined, definitions: Tabs): number {
		const matchingIndex = definitions.findIndex((definition) => definition.name === name);

		if (matchingIndex === -1) {
			return 0;
		}

		return matchingIndex;
	}

	function resolveTabName(name: TabName | undefined, definitions: Tabs): TabName {
		const matchingIndex = definitions.findIndex((definition) => definition.name === name);
		if (matchingIndex === -1) {
			return definitions[0].name;
		}

		return definitions[matchingIndex].name;
	}

	function findDuplicateTabName(definitions: Tabs): TabName | undefined {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const seen = new Set<TabName>();
		for (const definition of definitions) {
			if (seen.has(definition.name)) {
				return definition.name;
			}

			seen.add(definition.name);
		}

		return undefined;
	}

	function visibleTabIndices(activeIndex: number, previousIndex?: number): Array<number> {
		const visibleIndices = [activeIndex];
		const leftIndex =
			previousIndex !== undefined && previousIndex < activeIndex ? previousIndex : activeIndex - 1;
		const rightIndex =
			previousIndex !== undefined && previousIndex > activeIndex ? previousIndex : activeIndex + 1;

		if (leftIndex >= 0) {
			visibleIndices.push(leftIndex);
		}

		if (rightIndex <= tabs.length - 1) {
			visibleIndices.push(rightIndex);
		}

		return visibleIndices;
	}

	// svelte-ignore state_referenced_locally
	const normalizedInitialTabName = resolveTabName(initialTabName, tabs);
	// svelte-ignore state_referenced_locally
	const initialTabIndex = resolveTabIndex(normalizedInitialTabName, tabs);

	let activeTabName = $state<TabName>(normalizedInitialTabName);
	let targetTabIndex = $derived(resolveTabIndex(activeTabName, tabs));
	let targetTabName = $derived(tabs[targetTabIndex].name as TabName);
	let layerEls = $state<Array<HTMLDivElement | null>>([]);
	type TabLifecycleListeners = {
		[K in keyof TabLifecyclePhaseMap]?: Array<TabLifecyclePhaseMap[K]>;
	};
	let lifecycleListenersByName = new SvelteMap<TabName, TabLifecycleListeners>();
	let enteredTabFlagsByName = new SvelteMap<TabName, boolean>();
	let lastTabIndex = $state(initialTabIndex);
	let viewportEl = $state<HTMLDivElement | null>(null);
	let tabIndex = makeSpringStore(initialTabIndex, {
		stiffness: 512,
		damping: 48,
		precision: 0.01
	});
	let currentlyVisibleTabIndices = $derived(visibleTabIndices(targetTabIndex, lastTabIndex));

	function hasEnteredTab(name: TabName): boolean {
		return enteredTabFlagsByName.get(name) ?? false;
	}

	function markTabEntered(name: TabName): void {
		if (enteredTabFlagsByName.get(name)) {
			return;
		}

		enteredTabFlagsByName.set(name, true);
	}

	function invokeLifecycle<K extends keyof TabLifecyclePhaseMap>(name: TabName, phase: K): void {
		for (const listener of lifecycleListenersByName.get(name)?.[phase]?.slice() ?? []) {
			noexcept(listener);
		}
	}

	export async function goToTab(name: TabName): Promise<void> {
		const nextTabIndex = resolveTabIndex(name, tabs);
		const nextTabName = tabs[nextTabIndex].name as TabName;
		const currentTabIndex = targetTabIndex;
		const currentTabName = targetTabName;

		if (nextTabIndex === currentTabIndex) {
			activeTabName = nextTabName;
			return;
		}

		const nextTabHasEntered = hasEnteredTab(nextTabName);

		invokeLifecycle(currentTabName, 'beforePause');
		if (nextTabHasEntered) {
			invokeLifecycle(nextTabName, 'beforeResume');
		} else {
			markTabEntered(nextTabName);
			await tick();
			invokeLifecycle(nextTabName, 'beforeEnter');
		}

		lastTabIndex = currentTabIndex;
		activeTabName = nextTabName;

		tabIndex.target$.set(nextTabIndex);
		await tabIndex.idle();

		lastTabIndex = nextTabIndex;
		invokeLifecycle(currentTabName, 'afterPause');
		if (nextTabHasEntered) {
			invokeLifecycle(nextTabName, 'afterResume');
		} else {
			invokeLifecycle(nextTabName, 'afterEnter');
		}
	}

	function handleKeydown(event: KeyboardEvent): void {
		const activeLayerEl = layerEls[targetTabIndex] ?? null;
		if (!activeLayerEl) {
			return;
		}

		trapFocusIn(activeLayerEl, event);
	}

	setTabCtx<TabName>({
		tabIndex,
		goToTab,
		get tabName() {
			return activeTabName;
		},
		get targetTabIndex() {
			return targetTabIndex;
		},
		get tabNames() {
			return tabs.map((tab) => tab.name);
		}
	});

	useEventListener(
		() => viewportEl,
		'keydown',
		() => handleKeydown,
		undefined
	);

	$effect(() => {
		layerEls.length = tabs.length;
	});

	$effect(() => {
		const duplicateTabName = findDuplicateTabName(tabs);
		if (duplicateTabName !== undefined) {
			throw new Error(`duplicate tab name: ${duplicateTabName}`);
		}
	});

	$effect(() => {
		const nextActiveTabName = resolveTabName(activeTabName, tabs);
		if (nextActiveTabName !== activeTabName) {
			activeTabName = nextActiveTabName;
		}
	});

	$effect(() => {
		const knownNames = new Set(tabs.map((entry) => entry.name));
		for (const name of enteredTabFlagsByName.keys()) {
			if (!knownNames.has(name)) {
				enteredTabFlagsByName.delete(name);
			}
		}
	});

	$effect(() => {
		const knownNames = new Set(tabs.map((entry) => entry.name));
		for (const name of lifecycleListenersByName.keys()) {
			if (!knownNames.has(name)) {
				lifecycleListenersByName.delete(name);
			}
		}
	});

	$effect(() => {
		const nextLayerEl = layerEls[targetTabIndex] ?? null;
		if (!nextLayerEl || hasEnteredTab(targetTabName)) {
			return;
		}

		invokeLifecycle(targetTabName, 'beforeEnter');
		markTabEntered(targetTabName);
		invokeLifecycle(targetTabName, 'afterEnter');
	});

	$effect(() => {
		const nextTabIndex = targetTabIndex;
		const nextLayerEl = layerEls[targetTabIndex] ?? null;
		if (!nextLayerEl) {
			return;
		}

		void tick().then(() => {
			if (targetTabIndex !== nextTabIndex || layerEls[nextTabIndex] !== nextLayerEl) {
				return;
			}

			focusElement(nextLayerEl);
		});
	});
</script>

<div
	bind:this={viewportEl}
	{...forward}
	class:tab-router__viewport={true}
	style:pointer-events="auto"
>
	{#each tabs as entry, index (entry.name)}
		{@const isActive = index === targetTabIndex}
		{@const isVisible = currentlyVisibleTabIndices.includes(index)}
		{@const shouldMount = isVisible || hasEnteredTab(entry.name)}
		{@const zIndex = isActive ? 2 : isVisible ? 1 : 0}
		<div
			bind:this={layerEls[index]}
			class="tab-router__tab"
			class:is-active={isActive}
			aria-hidden={!isActive}
			inert={!isActive}
			tabindex="-1"
			style:visibility={isVisible ? 'visible' : 'hidden'}
			style:z-index={zIndex}
			style:pointer-events={isActive ? 'auto' : 'none'}
		>
			{#if shouldMount}
				<TabEntry
					Component={entry.component}
					props={entry.props}
					tabName={entry.name}
					lifecycleListeners={lifecycleListenersByName.get(entry.name) ?? {}}
					useLifecycleListenerListenersChange={(listeners) =>
						lifecycleListenersByName.set(entry.name, listeners)}
					tabIndex={$tabIndex}
					entryIndex={index}
					{targetTabIndex}
					{lastTabIndex}
				/>
			{/if}
		</div>
	{/each}

	{@render children?.({ tabIndex: $tabIndex, goToTab })}
</div>

<style>
	.tab-router__viewport {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
		overflow: hidden;
	}

	.tab-router__tab {
		position: absolute;
		inset: 0;
		transition: pointer-events 0s linear;
	}

	.tab-router__tab.is-active {
		z-index: 1;
	}
	
	[tabindex='-1']:focus {
		outline: none;
	}
</style>
