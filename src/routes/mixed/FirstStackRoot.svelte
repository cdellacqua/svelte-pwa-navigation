<script lang="ts">
	import { getOverlayCtx } from '$lib/index.js';
	import { getStackCtx } from '$lib/presentation/stack-base/context.js';
	import StackSurface from '$lib/presentation/stack/surfaces/StackSurface.svelte';
	import FirstStackDetail from './FirstStackDetail.svelte';
	import LocalDialog from './LocalDialog.svelte';
	import LocalSheet from './LocalSheet.svelte';

	const overlay = getOverlayCtx();
	const stack = getStackCtx();
	let lastDialog = $state('No dialog result yet.');

	async function openDialog(): Promise<void> {
		const result = await overlay.present(LocalDialog, {}, { dismissible: true });
		lastDialog = result.kind === 'done' ? result.value : 'dismissed';
	}

	async function openSheet(): Promise<void> {
		await overlay.present(LocalSheet, {}, { dismissible: true });
	}

	function push(): void {
		stack.push(FirstStackDetail, {});
	}
</script>

<StackSurface>
	<div class="screen screen--root">
		<section class="card">
			<p class="eyebrow">Tab 1</p>
			<h1>Root stack screen</h1>
			<p>
				This is the stack root inside the first tab. Its scroll behavior lives here on the child
				screen, not in the shared router surfaces.
			</p>
			<div class="actions">
				<button type="button" onclick={openDialog}>Open dialog</button>
				<button type="button" class="secondary" onclick={openSheet}>Open sheet</button>
				<button type="button" class="secondary" onclick={push}>Push</button>
			</div>
		</section>

		<section class="info-grid">
			<article>
				<h2>Last dialog</h2>
				<p>{lastDialog}</p>
			</article>
			<article>
				<h2>Hierarchy</h2>
				<p>OverlayHost -> TabRouter -> StackRouter</p>
			</article>
		</section>

		<section class="content-list">
			{#each Array.from({ length: 8 }, (_, index) => index + 1) as item (item)}
				<article>
					<h2>Scrollable section {item}</h2>
					<p>
						The root screen owns overflow so the content can extend beyond the phone frame without
						changing the shared router layout behavior.
					</p>
				</article>
			{/each}
		</section>
	</div>
</StackSurface>

<style>
	.screen {
		block-size: 100%;
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior-y: contain;
		padding: 4rem 1rem 6.5rem;
		box-sizing: border-box;
	}

	.card,
	.info-grid article,
	.content-list article {
		border-radius: 1.4rem;
		background: rgb(255 255 255 / 0.84);
		border: 1px solid rgb(148 163 184 / 0.18);
		box-shadow: 0 16px 32px rgb(15 23 42 / 0.08);
	}

	.card {
		padding: 1.35rem;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		font-size: 0.8rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #2563eb;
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
		background: #1d4ed8;
		color: white;
		cursor: pointer;
	}

	button.secondary {
		background: #0f172a;
	}

	.info-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.9rem;
		margin-top: 1rem;
	}

	.info-grid article,
	.content-list article {
		padding: 1rem;
	}

	.content-list {
		display: grid;
		gap: 0.9rem;
		margin-top: 1rem;
	}

	@media (max-width: 720px) {
		.info-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
