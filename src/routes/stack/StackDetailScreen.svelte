<script lang="ts">
	import { getStackCtx, getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import StackSurface from '$lib/presentation/stack/surfaces/StackSurface.svelte';
	import StackDemoFrame from './StackDemoFrame.svelte';
	import StackReviewScreen from './StackReviewScreen.svelte';

	let {
		title,
		body,
		depth = 1,
		accent = '#385c9b'
	}: {
		title: string;
		body: string;
		depth?: number;
		accent?: string;
	} = $props();

	const ctx = getStackCtx();
	const entryCtx = getStackEntryCtx();
	function openReview() {
		ctx.push(StackReviewScreen, {
			depth: depth + 1,
			accent,
			title: `${title} Review`
		});
	}

	function finishThisScreen(): void {
		ctx.pop({
			source: title,
			depth,
			completedAt: 'detail-screen'
		});
	}

	let result = $state<unknown>(null);
	entryCtx.useLifecycleListener('beforeResume', (returnValue) => {
		result = returnValue;
	});
</script>

<StackSurface>
	<StackDemoFrame eyebrow="Pushed Screen" {title} {body} {depth} {result}>
		<div class="accent-band" style={`--accent:${accent}`}></div>
		<div class="actions">
			<button type="button" onclick={openReview}>Push deeper screen</button>
			<button type="button" class="secondary" onclick={finishThisScreen}>Pop with result</button>
		</div>
		<div class="strip" aria-label="Sizes">
			{#each ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'] as size (size)}
				<span class="chip">{size}</span>
			{/each}
		</div>
		<input class="note" aria-label="Note" placeholder="A note for the order" />
		<p class="hint">
			Swipe from anywhere to go back, or use the pop action above. The sizes and the note keep their
			own sideways drags.
		</p>
	</StackDemoFrame>
</StackSurface>

<style>
	.accent-band {
		height: 0.5rem;
		border-radius: 999px;
		background: var(--accent);
	}

	.actions {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.9rem 1.35rem;
		font: inherit;
		font-weight: 600;
		background: #20324f;
		color: white;
		cursor: pointer;
	}

	button.secondary {
		background: #8f4d3f;
	}

	.strip {
		display: flex;
		gap: 0.5rem;
		overflow-x: auto;
	}

	.chip {
		flex: none;
		padding: 0.6rem 1.4rem;
		border-radius: 999px;
		background: rgb(237 243 252 / 0.95);
	}

	.note {
		font: inherit;
		padding: 0.75rem 1rem;
		border: 1px solid #b7c5d8;
		border-radius: 0.75rem;
	}

	.result-card {
		padding: 1rem 1.1rem;
		border-radius: 1.1rem;
		background: rgb(237 243 252 / 0.95);
	}

	.result-card h2,
	.result-card p,
	.hint {
		margin: 0;
	}

	.result-card h2 {
		margin-bottom: 0.45rem;
		font-size: 1rem;
	}

	.hint {
		color: #4a617d;
	}
</style>
