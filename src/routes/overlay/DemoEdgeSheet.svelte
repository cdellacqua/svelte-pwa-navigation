<script lang="ts">
	import DemoEdgeSheet from './DemoEdgeSheet.svelte';
	import EdgePicker from './EdgePicker.svelte';
	import { SheetSurface, getOverlayCtx, type DragEdge } from '../../lib/index.js';

	let { initialEdge }: { initialEdge: DragEdge } = $props();

	const overlay = getOverlayCtx();
	// svelte-ignore state_referenced_locally
	let edge = $state(initialEdge);
	let fill = $state(false);
	const orders = Array.from({ length: 40 }, (_, i) => `Order ${i + 1}`);
</script>

<SheetSurface {edge} size={fill ? 'fill' : 'content'} maxWidth="28rem">
	<div class="sheet sheet--{edge}">
		<div class="grabber" aria-hidden="true"></div>
		<div class="content">
			<h2>Sheet from the {edge}</h2>
			<EdgePicker bind:edge />
			<label><input type="checkbox" bind:checked={fill} />Fill</label>
			<input type="text" placeholder="Notes" aria-label="Notes" />
			<button type="button" onclick={() => overlay.present(DemoEdgeSheet, { initialEdge: edge })}
				>Open nested edge sheet</button
			>
			<ul aria-label="Orders">
				{#each orders as order (order)}
					<li>{order}</li>
				{/each}
			</ul>
		</div>
	</div>
</SheetSurface>

<style>
	.sheet {
		display: flex;
		gap: 0.85rem;
		min-height: 0;
		padding: 0.85rem 1.25rem;
		background: #fff8f1;
	}

	.sheet--bottom {
		flex-direction: column;
	}

	.sheet--top {
		flex-direction: column-reverse;
	}

	.sheet--left {
		flex-direction: row-reverse;
		padding-inline-end: 0.85rem;
	}

	.sheet--right {
		flex-direction: row;
		padding-inline-start: 0.85rem;
	}

	.grabber {
		flex: none;
		align-self: center;
		width: 3rem;
		height: 0.3rem;
		border-radius: 999px;
		background: rgb(104 82 60 / 0.35);
	}

	.sheet--left > .grabber,
	.sheet--right > .grabber {
		width: 0.3rem;
		height: 3rem;
	}

	.content {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		min-height: 0;
	}

	h2 {
		margin: 0;
	}

	label {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	input[type='checkbox'] {
		margin: 0;
		accent-color: #c96f3b;
	}

	input[type='text'] {
		/* iOS zooms in on focus below 16px */
		font: inherit;
		font-size: max(1rem, 16px);
		padding: 0.75rem;
		border: 1px solid rgb(129 95 61 / 0.4);
		border-radius: 0.75rem;
	}

	button {
		align-self: start;
		border: 0;
		border-radius: 999px;
		padding: 0.65rem 1rem;
		font: inherit;
		background: #7c4a27;
		color: #fff8f1;
		cursor: pointer;
	}

	ul {
		flex: 1;
		min-height: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-y: auto;
		overscroll-behavior-y: contain;
	}

	li {
		padding: 0.85rem 0.25rem;
		border-bottom: 1px solid rgb(129 95 61 / 0.18);
	}
</style>
