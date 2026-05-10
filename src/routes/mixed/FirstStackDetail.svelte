<script lang="ts">
	import { getOverlayCtx } from '$lib/index.js';
	import { getStackCtx } from '$lib/presentation/stack-base/context.js';
	import StackSurface from '$lib/presentation/stack/surfaces/StackSurface.svelte';
	import LocalSheet from './LocalSheet.svelte';

	const overlay = getOverlayCtx();
	const stack = getStackCtx();
	let lastSheet = $state('No sheet result yet.');

	async function openSheet(): Promise<void> {
		const result = await overlay.present(LocalSheet, {}, { dismissible: true });
		lastSheet = result.kind === 'done' ? result.value : 'dismissed';
	}

	function pop(): void {
		stack.pop({ source: 'detail' });
	}
</script>

<StackSurface>
	<div class="screen screen--detail">
		<section class="card">
			<p class="eyebrow">Tab 1</p>
			<h1>Deeper stack screen</h1>
			<p>
				This is the pushed screen. From here you can present a sheet through the shared overlay host
				or pop back to the root stack entry.
			</p>
			<div class="actions">
				<button type="button" onclick={openSheet}>Open sheet</button>
				<button type="button" class="secondary" onclick={pop}>Pop</button>
			</div>
		</section>

		<section class="status-panel">
			<h2>Last sheet</h2>
			<p>{lastSheet}</p>
		</section>

		<section class="content-list">
			{#each Array.from({ length: 7 }, (_, index) => index + 1) as item (item)}
				<article>
					<h2>Detail note {item}</h2>
					<p>
						The pushed screen also owns its own overflow container, so the stack depth does not rely
						on shared surfaces becoming scroll containers.
					</p>
				</article>
			{/each}
		</section>
	</div>
</StackSurface>

<style>
	.screen {
		background: white;
		block-size: 100%;
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior-y: contain;
		padding: 4rem 1rem 6.5rem;
		box-sizing: border-box;
	}

	.card,
	.status-panel,
	.content-list article {
		border-radius: 1.4rem;
		background: rgb(255 255 255 / 0.84);
		border: 1px solid rgb(148 163 184 / 0.18);
		box-shadow: 0 16px 32px rgb(15 23 42 / 0.08);
	}

	.card,
	.status-panel,
	.content-list article {
		padding: 1rem;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		font-size: 0.8rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #7c3aed;
	}

	h1,
	h2,
	p {
		margin-top: 0;
	}

	h1 {
		margin-bottom: 0.7rem;
		font-size: clamp(2rem, 8vw, 3.4rem);
		line-height: 0.96;
	}

	p {
		line-height: 1.6;
	}

	.actions {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin-top: 1.25rem;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.85rem 1.25rem;
		font: inherit;
		font-weight: 700;
		background: #7c3aed;
		color: white;
		cursor: pointer;
	}

	button.secondary {
		background: #334155;
	}

	.status-panel,
	.content-list {
		margin-top: 1rem;
	}

	.content-list {
		display: grid;
		gap: 0.9rem;
	}
</style>
