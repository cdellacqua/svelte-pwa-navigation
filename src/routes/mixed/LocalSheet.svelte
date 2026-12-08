<script lang="ts">
	import { SheetSurface } from '$lib/index.js';

	let {
		done,
		dismiss
	}: {
		done(value: string): void;
		dismiss(): void;
	} = $props();
</script>

<SheetSurface>
	<div class="sheet-card">
		<p class="eyebrow">Sheet</p>
		<h2>Deeper stack screen</h2>
		<p>This sheet is presented from the pushed stack screen inside tab 1.</p>
		<div class="sheet-copy">
			{#each Array.from({ length: 4 }, (_, index) => index + 1) as item (item)}
				<p>
					Sheet detail {item}. This content lives in a route-local sheet component and confirms
					overlays still present above the nested tab and stack hierarchy.
				</p>
			{/each}
		</div>
		<div class="actions">
			<button type="button" onclick={() => done('sheet-complete')}>Done</button>
			<button type="button" class="secondary" onclick={dismiss}>Dismiss</button>
		</div>
	</div>
</SheetSurface>

<style>
	.sheet-card {
		padding: 1.25rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom, 0px));
		overflow-y: auto;
		overscroll-behavior-y: contain;
		display: grid;
		gap: 0.85rem;
		background: white;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.78rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #7c3aed;
	}

	h2,
	p {
		margin-top: 0;
	}

	.sheet-copy {
		display: grid;
		gap: 0.65rem;
	}

	.actions {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.8rem 1.15rem;
		font: inherit;
		font-weight: 700;
		background: #7c3aed;
		color: white;
		cursor: pointer;
	}

	button.secondary {
		background: #475569;
	}
</style>
