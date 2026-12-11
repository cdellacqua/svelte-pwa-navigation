<script lang="ts">
	import { getStackCtx, getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import StackSurface from '$lib/presentation/stack/surfaces/StackSurface.svelte';
	import StackDemoFrame from './StackDemoFrame.svelte';
	import StackDetailScreen from './StackDetailScreen.svelte';
	import { reducedMotion } from '$lib/presentation/reduced-motion.svelte.js';
	// import StackReviewScreen from './StackReviewScreen.svelte';

	const ctx = getStackCtx();
	const entryCtx = getStackEntryCtx();

	function openDetail(kind: 'order' | 'product') {
		ctx.push(StackDetailScreen, {
			title: kind === 'order' ? 'Order Timeline' : 'Product Details',
			depth: 1,
			accent: kind === 'order' ? '#2f6d62' : '#385c9b',
			body:
				kind === 'order'
					? 'This child screen was pushed through StackRouter. It can push deeper, then resolve back to this entry.'
					: 'This path demonstrates that the fullscreen stack adapter can reuse the same core renderer and lifecycle plumbing as OverlayHost.'
		});
	}

	let result = $state<unknown>(null);
	entryCtx.useLifecycleListener('beforeResume', (returnValue) => {
		result = returnValue;
	});

	function openBatchedReviewFlow() {
		ctx.pushMany([
			[
				StackDetailScreen,
				{
					title: 'Order Timeline',
					depth: 1,
					accent: '#2f6d62',
					body: 'This child screen was pushed through StackRouter. It can push deeper, then resolve back to this entry.'
				}
			],
			[
				StackDetailScreen,
				{
					title: 'Product Details',
					depth: 2,
					accent: '#385c9b',
					body: 'This path demonstrates that the fullscreen stack adapter can reuse the same core renderer and lifecycle plumbing as OverlayHost.'
				}
			]
		]);
	}
</script>

<StackSurface>
	<StackDemoFrame
		eyebrow="Stack Router"
		title="Root Screen"
		body="This root screen owns push operations. Use the buttons below to open child screens, then return results back to this entry by popping the stack."
		depth={0}
		{result}
	>
		<div class="actions">
			<button type="button" onclick={() => openDetail('order')}>Open order flow</button>
			<button type="button" class="secondary" onclick={() => openDetail('product')}
				>Open product flow</button
			>
			<button type="button" class="secondary" onclick={openBatchedReviewFlow}
				>Open batched review flow</button
			>
		</div>
		<label class="motion">
			Motion
			<select
				value={String(reducedMotion.override)}
				onchange={(e) => {
					const { value } = e.currentTarget;
					reducedMotion.override = value === 'null' ? null : value === 'true';
				}}
			>
				<option value="null">Follow the system</option>
				<option value="true">Reduced</option>
				<option value="false">Full</option>
			</select>
		</label>
	</StackDemoFrame>
</StackSurface>

<style>
	.motion {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin-top: 1rem;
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
		background: #2f6d62;
	}

	.result-card {
		padding: 1rem 1.1rem;
		border-radius: 1.1rem;
		background: rgb(237 243 252 / 0.95);
	}

	.result-card h2 {
		margin: 0 0 0.45rem;
		font-size: 1rem;
	}

	.result-card p {
		margin: 0;
		line-height: 1.55;
	}
</style>
