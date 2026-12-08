<script lang="ts">
	import DemoFilterSheet from './DemoFilterSheet.svelte';
	import { SheetSurface, getOverlayCtx } from '../../lib/index.js';

	let {
		size,
		done
	}: {
		size: 'content' | 'fill';
		done(v: string): void;
	} = $props();

	const overlay = getOverlayCtx();
	const cities = Array.from(
		{ length: 40 },
		(_, i) => `${['Amsterdam', 'Berlin', 'Copenhagen', 'Dublin'][i % 4]} ${i + 1}`
	);
	let query = $state('');
	const matches = $derived(
		cities.filter((city) => city.toLowerCase().includes(query.trim().toLowerCase()))
	);

	async function openNested(nestedSize: 'content' | 'fill'): Promise<void> {
		const result = await overlay.present<string, { size: 'content' | 'fill' }>(DemoFilterSheet, {
			size: nestedSize
		});

		if (result.kind === 'done') {
			query = result.value;
		}
	}
</script>

<SheetSurface {size}>
	<div class="sheet">
		<div class="grabber" aria-hidden="true"></div>
		<h2>Pick a city ({size})</h2>
		<div class="nested">
			<button type="button" onclick={() => openNested('fill')}>Nested fill</button>
			<button type="button" onclick={() => openNested('content')}>Nested content</button>
		</div>
		<input type="search" placeholder="Search" aria-label="Search cities" bind:value={query} />
		<ul>
			{#each matches as city (city)}
				<li><button type="button" onclick={() => done(city)}>{city}</button></li>
			{:else}
				<li>No matches</li>
			{/each}
		</ul>
	</div>
</SheetSurface>

<style>
	.sheet {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-height: 0;
		padding: 0.85rem 1.25rem 0;
		background: #fff8f1;
	}

	.grabber {
		flex: none;
		width: 3rem;
		height: 0.3rem;
		margin: 0 auto;
		border-radius: 999px;
		background: rgb(104 82 60 / 0.35);
	}

	h2 {
		margin: 0;
	}

	.nested {
		display: flex;
		gap: 0.6rem;
	}

	.nested button {
		border: 0;
		border-radius: 999px;
		padding: 0.65rem 1rem;
		font: inherit;
		background: #7c4a27;
		color: #fff8f1;
	}

	input {
		/* iOS zooms in on focus below 16px */
		font: inherit;
		font-size: max(1rem, 16px);
		padding: 0.75rem;
		border: 1px solid rgb(129 95 61 / 0.4);
		border-radius: 0.75rem;
	}

	ul {
		flex: 1;
		min-height: 0;
		margin: 0;
		padding: 0 0 1rem;
		list-style: none;
		overflow-y: auto;
		overscroll-behavior-y: contain;
	}

	li button {
		width: 100%;
		padding: 0.85rem 0.25rem;
		border: 0;
		border-bottom: 1px solid rgb(129 95 61 / 0.18);
		font: inherit;
		text-align: left;
		color: inherit;
		background: none;
	}
</style>
