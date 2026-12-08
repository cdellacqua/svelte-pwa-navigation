<script lang="ts">
	import DemoSheet from './DemoSheet.svelte';
	import { SheetSurface, getOverlayCtx } from '../../lib/index.js';

	type DemoSheetResult = { role: 'select'; method: string };

	let {
		title,
		currentMethod,
		body = 'Choose a shipping method for the current order.',
		sections = [],
		done,
		depth = 1
	}: {
		title: string;
		currentMethod: string;
		body?: string;
		sections?: string[];
		depth?: number;
		done(v: DemoSheetResult): void;
	} = $props();
	const overlay = getOverlayCtx();
	const methods = ['Economy', 'Standard', 'Express', 'Courier'];
	let nestedResult = $state('No nested sheet opened yet.');

	function select(method: string): void {
		done({ role: 'select', method });
	}

	async function openNestedSheet(): Promise<void> {
		const nextMethod = methods[(methods.indexOf(currentMethod) + 1) % methods.length] ?? 'Economy';
		const result = await overlay.present(
			DemoSheet,
			{
				title: `Choose shipping speed · Layer ${depth + 1}`,
				currentMethod: nextMethod,
				body,
				sections,
				depth: depth + 1
			},
			{
				dismissible: true
			}
		);

		nestedResult = result.kind;
	}
</script>

<SheetSurface>
	<div class="sheet">
		<div class="grabber" aria-hidden="true"></div>
		<p class="label">Sheet</p>
		<h2>{title}</h2>
		<p class="description">Current choice: {currentMethod}</p>
		<p class="body-copy">{body}</p>
		<div class="meta-row">
			<p>Layer {depth}</p>
			<div class="meta-actions">
				<button type="button" class="nested-trigger" onclick={openNestedSheet}
					>Open nested sheet</button
				>
			</div>
		</div>
		<p class="nested-result">{nestedResult}</p>
		{#if sections.length > 0}
			<div class="sections">
				{#each sections as section (section)}
					<p>{section}</p>
				{/each}
			</div>
		{/if}
		<div class="options">
			{#each methods as method (method)}
				<button
					type="button"
					class:active={method === currentMethod}
					onclick={() => select(method)}
				>
					<span>{method}</span>
					{#if method === currentMethod}
						<strong>Current</strong>
					{/if}
				</button>
			{/each}
		</div>
	</div></SheetSurface
>

<style>
	.sheet {
		padding: 0.85rem 1.25rem 1.4rem;
		overflow-y: auto;
		overscroll-behavior-y: contain;
		background: #fff8f1;
		box-shadow: 0 -24px 60px rgb(27 23 17 / 0.2);
	}

	.grabber {
		width: 3rem;
		height: 0.3rem;
		margin: 0 auto 1rem;
		border-radius: 999px;
		background: rgb(104 82 60 / 0.35);
		cursor: ns-resize;
	}

	.label {
		margin: 0 0 0.4rem;
		font-size: 0.78rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #9b6d43;
	}

	h2 {
		margin: 0 0 0.25rem;
		font-size: 1.8rem;
	}

	.description {
		margin: 0 0 1rem;
		color: #5f5345;
	}

	.body-copy {
		margin: 0 0 1rem;
		color: #4f463d;
	}

	.meta-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		margin: 0 0 0.75rem;
		color: #6f5d4a;
	}

	.meta-row p {
		margin: 0;
		font-size: 0.95rem;
	}

	.meta-actions {
		display: flex;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.nested-trigger {
		border: 0;
		border-radius: 999px;
		padding: 0.65rem 1rem;
		font: inherit;
		font-size: 0.92rem;
		font-weight: 600;
		background: #7c4a27;
		color: #fff8f1;
		cursor: pointer;
	}

	.dismiss-trigger {
		border: 0;
		border-radius: 999px;
		padding: 0.65rem 1rem;
		font: inherit;
		font-size: 0.92rem;
		font-weight: 600;
		background: #9b6d43;
		color: #fff8f1;
		cursor: pointer;
	}

	.nested-result {
		margin: 0 0 1rem;
		font-size: 0.92rem;
		color: #7c6a58;
	}

	.sections {
		display: grid;
		gap: 0.9rem;
		margin: 0 0 1rem;
	}

	.sections p {
		margin: 0;
		color: #584d42;
		line-height: 1.55;
	}

	.options {
		display: grid;
		gap: 0.75rem;
	}

	.options button {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		width: 100%;
		border: 1px solid rgb(129 95 61 / 0.18);
		border-radius: 1rem;
		padding: 1rem;
		font: inherit;
		text-align: left;
		background: #fffdf9;
		cursor: pointer;
	}

	.options button.active {
		border-color: #cb6f39;
		background: #fff1e6;
	}

	strong {
		font-size: 0.82rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #cb6f39;
	}
</style>
