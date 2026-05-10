<script lang="ts">
	type DemoTabName = 'home' | 'discover' | 'library';

	let {
		tabIndex,
		goToTab
	}: {
		tabIndex: number;
		goToTab(name: DemoTabName): Promise<void>;
	} = $props();

	const tabs = [
		{ name: 'home', label: 'Home', glyph: 'H' },
		{ name: 'discover', label: 'Discover', glyph: 'D' },
		{ name: 'library', label: 'Library', glyph: 'L' }
	] as const;

	const tabCount = tabs.length;
	const tabIndexLabel = $derived(tabIndex.toFixed(2));
</script>

<div class="demo-shell">
	<div class="demo-shell__status">
		<p>Animated index {tabIndexLabel}</p>
	</div>

	<div
		class="demo-shell__tablist"
		role="tablist"
		aria-label="Demo tabs"
		style={`--tab-count:${tabCount}; --tab-index:${tabIndex};`}
	>
		<div class="demo-shell__indicator-rail" aria-hidden="true">
			<div class="demo-shell__indicator"></div>
		</div>
		{#each tabs as tab, index (tab.name)}
			<button
				type="button"
				role="tab"
				aria-selected={Math.round(tabIndex) === index}
				class:is-selected={Math.round(tabIndex) === index}
				onclick={() => goToTab(tab.name)}
			>
				<span class="demo-shell__glyph" aria-hidden="true">{tab.glyph}</span>
				<span>{tab.label}</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.demo-shell {
		position: absolute;
		inset: 0;
		z-index: 3;
		pointer-events: none;
	}

	.demo-shell__status {
		position: absolute;
		top: 1rem;
		right: 1rem;
		pointer-events: none;
		padding: 0.45rem 0.7rem;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.68);
		border: 1px solid rgb(15 23 42 / 0.08);
		backdrop-filter: blur(14px);
		box-shadow: 0 12px 24px rgb(15 23 42 / 0.08);
	}

	.demo-shell__status p {
		margin: 0;
		font-size: 0.82rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: #334155;
	}

	.demo-shell__tablist {
		z-index: 2;
		pointer-events: auto;
		backdrop-filter: blur(14px);
		position: absolute;
		left: 0.85rem;
		right: 0.85rem;
		bottom: 0.85rem;
		padding: 0.45rem;
		border-radius: 1.35rem;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.3rem;
		background: rgb(255 251 244 / 0.76);
		border: 1px solid rgb(15 23 42 / 0.08);
		box-shadow: 0 18px 35px rgb(15 23 42 / 0.12);
	}

	.demo-shell__indicator-rail {
		position: absolute;
		left: 0.45rem;
		right: 0.45rem;
		bottom: 0.28rem;
		height: 0.2rem;
		pointer-events: none;
	}

	.demo-shell__indicator {
		height: 100%;
		width: calc(100% / var(--tab-count));
		border-radius: 999px;
		background: #111827;
		transform: translateX(calc(var(--tab-index) * 100%));
		will-change: transform;
	}

	button {
		border: 0;
		border-radius: 1rem;
		padding: 0.7rem 0.65rem 0.8rem;
		font: inherit;
		font-weight: 600;
		background: transparent;
		color: #475569;
		cursor: pointer;
		display: grid;
		justify-items: center;
		gap: 0.25rem;
		position: relative;
		z-index: 1;
		transition: color 160ms ease;
	}

	button.is-selected {
		color: #111827;
	}

	.demo-shell__glyph {
		display: inline-grid;
		place-items: center;
		width: 1.8rem;
		height: 1.8rem;
		border-radius: 999px;
		background: rgb(15 23 42 / 0.08);
		font-size: 0.76rem;
		font-weight: 800;
	}

	button.is-selected .demo-shell__glyph {
		background: rgb(17 24 39 / 0.12);
	}

	@media (max-width: 720px) {
		.demo-shell__tablist {
			left: 0.65rem;
			right: 0.65rem;
			bottom: 0.65rem;
		}
	}
</style>
