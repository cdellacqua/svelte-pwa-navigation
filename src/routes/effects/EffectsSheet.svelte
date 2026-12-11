<script lang="ts">
	import { SheetSurface } from '$lib/index.js';
	import { pageFlip } from './effects.js';

	let { dismiss }: { done(value: undefined): void; dismiss(): void } = $props();
</script>

<SheetSurface effect={pageFlip}>
	<div class="sheet">
		<h2>A page that flips up</h2>
		<p>
			It's hinged on the bottom of the screen. Drag it down to lay it flat again: the effect follows
			the finger.
		</p>
		<button type="button" onclick={dismiss}>Close</button>
	</div>
</SheetSurface>

<style>
	.sheet {
		display: grid;
		gap: 0.75rem;
		padding: 1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom, 0px));
		background: #fffdf7;
	}

	h2,
	p {
		margin: 0;
	}

	p {
		line-height: 1.6;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.9rem 1.25rem;
		font: inherit;
		font-weight: 700;
		background: #7c3aed;
		color: white;
		cursor: pointer;
	}
</style>
