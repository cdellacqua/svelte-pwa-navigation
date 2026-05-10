<script lang="ts">
	import { DialogSurface } from '../../lib/index.js';

	let {
		title,
		body,
		done,
		dismiss,
		sections = []
	}: {
		title: string;
		body: string;
		sections?: string[];
		done(v: void, options?: { animated?: boolean }): void;
		dismiss(options?: { animated?: boolean }): void;
	} = $props();

	function cancel(): void {
		dismiss();
	}

	function confirm(): void {
		done();
	}

	function confirmWithoutAnimation(): void {
		done(undefined, { animated: false });
	}
</script>

<DialogSurface>
	<div class="dialog">
		<div class="dialog-header">
			<p class="label">Dialog</p>
			<h2>{title}</h2>
		</div>
		<div class="content">
			<p>{body}</p>

			{#each sections as section (section)}
				<p>{section}</p>
			{/each}
		</div>
		<div class="actions">
			<button type="button" class="ghost" onclick={confirmWithoutAnimation}
				>Confirm instantly</button
			>
			<button type="button" class="secondary" onclick={cancel}>Cancel</button>
			<button type="button" onclick={confirm}>Confirm</button>
		</div>
	</div>
</DialogSurface>

<style>
	.dialog {
		padding: 0 1.5rem;
		max-height: 100%;
		border-radius: 1.5rem;
		background: #fffaf3;
		box-shadow: 0 24px 70px rgb(27 23 17 / 0.22);
		overflow: auto;
		overscroll-behavior-y: contain;
	}

	.dialog-header {
		padding-top: 1.5rem;
		padding-bottom: 0.5rem;
		position: sticky;
		background: inherit;
		top: 0;
	}
	.label {
		margin: 0 0 0.5rem;
		font-size: 0.78rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #9b6d43;
	}

	h2 {
		margin: 0 0 0.75rem;
		font-size: 1.75rem;
	}

	.content {
		display: grid;
		gap: 1rem;
	}

	p {
		margin: 0;
		line-height: 1.6;
	}

	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.75rem;
		padding-top: 1rem;
		padding-bottom: 1.5rem;
		position: sticky;
		bottom: 0;
		background: inherit;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.75rem 1.1rem;
		font: inherit;
		font-weight: 600;
		background: #2f3d4f;
		color: #fff7ed;
		cursor: pointer;
	}

	button.secondary {
		background: #d6c5ad;
		color: #2b241a;
	}

	button.ghost {
		background: transparent;
		color: #7f5730;
		box-shadow: inset 0 0 0 1px rgb(155 109 67 / 0.24);
	}
</style>
