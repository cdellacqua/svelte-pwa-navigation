<script lang="ts">
	import { DialogSurface } from '$lib/index.js';
	import { newspaper } from './effects.js';

	let { dismiss }: { done(value: undefined): void; dismiss(): void } = $props();
</script>

<DialogSurface effect={newspaper}>
	<div class="dialog">
		<p class="masthead">The Daily Effect</p>
		<h2>Dialog spins in, twice</h2>
		<p>Two turns around its center, growing from half its size as it fades in.</p>
		<button type="button" onclick={dismiss}>Close</button>
	</div>
</DialogSurface>

<style>
	.dialog {
		width: min(22rem, calc(100% - 2rem));
		padding: 1.25rem;
		border: 3px double #1c1917;
		background: #faf6ec;
		font-family: Georgia, 'Times New Roman', serif;
		box-shadow: 0 28px 60px rgb(15 23 42 / 0.25);
	}

	.masthead {
		margin: 0 0 0.5rem;
		padding-bottom: 0.4rem;
		border-bottom: 1px solid #1c1917;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: 0.2em;
		text-align: center;
		text-transform: uppercase;
	}

	h2 {
		margin: 0 0 0.5rem;
		font-size: 1.6rem;
	}

	p {
		line-height: 1.5;
	}

	button {
		border: 1px solid #1c1917;
		padding: 0.6rem 1rem;
		font: inherit;
		background: none;
		cursor: pointer;
	}
</style>
