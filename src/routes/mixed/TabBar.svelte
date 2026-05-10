<script lang="ts">
	type TabName = 'tab1' | 'tab2' | 'tab3';

	let {
		tabIndex,
		goToTab
	}: {
		tabIndex: number;
		goToTab(name: TabName): Promise<void>;
	} = $props();

	const tabs = [
		{ name: 'tab1', label: 'Tab 1' },
		{ name: 'tab2', label: 'Tab 2' },
		{ name: 'tab3', label: 'Tab 3' }
	] as const;
</script>

<div class="tab-bar-shell">
	<div class="status-pill">Index {tabIndex.toFixed(2)}</div>
	<div class="tab-bar" role="tablist" aria-label="Mixed demo tabs">
		{#each tabs as tab, index (tab.name)}
			<button
				type="button"
				role="tab"
				aria-selected={Math.round(tabIndex) === index}
				class:is-active={Math.round(tabIndex) === index}
				onclick={() => goToTab(tab.name)}
			>
				{tab.label}
			</button>
		{/each}
	</div>
</div>

<style>
	.tab-bar-shell {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 20;
	}

	.status-pill {
		position: absolute;
		top: 0.9rem;
		right: 0.9rem;
		z-index: 1;
		padding: 0.45rem 0.7rem;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.74);
		backdrop-filter: blur(12px);
		font-size: 0.78rem;
		font-weight: 700;
		color: #334155;
		pointer-events: none;
	}

	.tab-bar {
		position: absolute;
		left: 0.75rem;
		right: 0.75rem;
		bottom: 0.75rem;
		z-index: 1;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.45rem;
		padding: 0.45rem;
		border-radius: 1.25rem;
		background: rgb(255 251 245 / 0.82);
		border: 1px solid rgb(15 23 42 / 0.08);
		box-shadow: 0 18px 32px rgb(15 23 42 / 0.12);
		backdrop-filter: blur(12px);
		pointer-events: auto;
	}

	button {
		border: 0;
		border-radius: 0.95rem;
		padding: 0.8rem 0.6rem;
		font: inherit;
		font-weight: 700;
		background: transparent;
		color: #475569;
		cursor: pointer;
	}

	button.is-active {
		background: #18212b;
		color: white;
	}
</style>
