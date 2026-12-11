<script lang="ts">
	import { getOverlayCtx, getStackCtx, StackSurface } from '$lib/index.js';
	import { cornerPivot } from './effects.js';
	import EffectsDetail from './EffectsDetail.svelte';
	import EffectsDialog from './EffectsDialog.svelte';
	import EffectsSheet from './EffectsSheet.svelte';

	let { title }: { title: string } = $props();

	const stack = getStackCtx();
	const overlay = getOverlayCtx();
</script>

<StackSurface effect={cornerPivot}>
	<div class="screen">
		<p class="eyebrow">{title}</p>
		<h1>Effects</h1>
		<p>
			Every transition here is an <code>effect</code>: tabs turn as a cube, screens swing around
			their bottom-left corner, the sheet flips up like a page and the dialog spins in like a
			newspaper.
		</p>
		<div class="actions">
			<button type="button" onclick={() => stack.push(EffectsDetail, { title })}>Push</button>
			<button
				type="button"
				onclick={() => overlay.present(EffectsSheet, {}, { dismissible: true })}
			>
				Open sheet
			</button>
			<button
				type="button"
				onclick={() => overlay.present(EffectsDialog, {}, { dismissible: true })}
			>
				Open dialog
			</button>
		</div>
	</div>
</StackSurface>

<style>
	.screen {
		box-sizing: border-box;
		block-size: 100%;
		padding: 3rem 1.25rem 6rem;
		overflow-y: auto;
		background: linear-gradient(160deg, hsl(var(--hue) 80% 96%), hsl(var(--hue) 60% 86%));
	}

	.eyebrow {
		margin: 0;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: hsl(var(--hue) 70% 35%);
	}

	h1 {
		margin: 0.3rem 0 0.8rem;
		font-size: 3rem;
		line-height: 1;
	}

	p {
		line-height: 1.6;
	}

	.actions {
		display: grid;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.9rem 1.25rem;
		font: inherit;
		font-weight: 700;
		background: hsl(var(--hue) 70% 35%);
		color: white;
		cursor: pointer;
	}
</style>
