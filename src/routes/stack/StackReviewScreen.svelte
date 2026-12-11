<script lang="ts">
	import { getStackCtx, getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import StackSurface from '$lib/presentation/stack/surfaces/StackSurface.svelte';
	import StackDemoFrame from './StackDemoFrame.svelte';

	let {
		title,
		depth,
		accent = '#385c9b'
	}: {
		title: string;
		depth: number;
		accent?: string;
	} = $props();

	const ctx = getStackCtx();
	const entryCtx = getStackEntryCtx();

	function approve(): void {
		ctx.pop(`Approved ${title} at depth ${depth}`);
	}

	function reject(): void {
		ctx.pop(`Rejected ${title} at depth ${depth}`);
	}

	let result = $state<unknown>(null);
	entryCtx.useLifecycleListener('beforeResume', (returnValue) => {
		result = returnValue;
	});

	// function popManyToRoot(): void {
	// 	ctx.popMany(depth, `Returned directly from ${title} at depth ${depth}`);
	// }
</script>

<!-- Back only from the edge, as for content that drags sideways without scrolling. -->
<StackSurface swipeBackZone={20}>
	<StackDemoFrame
		eyebrow="Deep Screen"
		{title}
		body="This final screen demonstrates a deeper stack level returning a primitive result back to the previous screen."
		{depth}
		{result}
	>
		<div class="summary" style={`--accent:${accent}`}>
			<p>
				The stack is now three screens deep. Approve or reject to resolve this screen back to its
				caller.
			</p>
		</div>
		<div class="actions">
			<button type="button" onclick={approve}>Approve</button>
			<button type="button" class="secondary" onclick={reject}>Reject</button>
			<!-- <button type="button" class="tertiary" onclick={popManyToRoot}>Pop To Root</button> -->
		</div>
	</StackDemoFrame>
</StackSurface>

<style>
	.summary {
		padding: 1rem 1.1rem;
		border-left: 0.45rem solid var(--accent);
		border-radius: 1rem;
		background: rgb(237 243 252 / 0.95);
	}

	.summary p {
		margin: 0;
		line-height: 1.6;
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

	button.tertiary {
		background: #2f6d62;
	}
</style>
