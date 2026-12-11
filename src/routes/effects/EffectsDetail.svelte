<script lang="ts">
	import { getStackCtx, StackSurface } from '$lib/index.js';
	import { cornerPivot } from './effects.js';

	let { title }: { title: string } = $props();

	const stack = getStackCtx();
</script>

<StackSurface effect={cornerPivot}>
	<div class="screen">
		<p class="eyebrow">{title}</p>
		<h1>One level deep</h1>
		<p>This screen swung in around its bottom-left corner, and leans back out the same way.</p>
		<button type="button" onclick={() => stack.pop()}>Back</button>
	</div>
</StackSurface>

<style>
	.screen {
		box-sizing: border-box;
		block-size: 100%;
		padding: 3rem 1.25rem 6rem;
		background: linear-gradient(200deg, hsl(calc(var(--hue) + 40) 80% 94%), white);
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
		font-size: 2.4rem;
		line-height: 1;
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
		background: #0f172a;
		color: white;
		cursor: pointer;
	}
</style>
