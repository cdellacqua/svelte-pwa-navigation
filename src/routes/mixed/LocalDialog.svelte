<script lang="ts">
	import { DialogSurface } from '$lib/index.js';

	let {
		done,
		dismiss
	}: {
		done(value: string): void;
		dismiss(): void;
	} = $props();
</script>

<DialogSurface>
	<div class="dialog-card">
		<p class="eyebrow">Dialog</p>
		<h2>First tab root</h2>
		<p>This dialog is local to the rebuilt mixed route and presented from the tab 1 stack root.</p>
		<div class="actions">
			<button type="button" onclick={() => done('confirmed')}>Confirm</button>
			<button type="button" class="secondary" onclick={dismiss}>Dismiss</button>
		</div>
	</div>
</DialogSurface>

<style>
	.dialog-card {
		width: min(24rem, calc(100vw - 2rem));
		padding: 1.25rem;
		border-radius: 1.4rem;
		background: white;
		box-shadow: 0 28px 60px rgb(15 23 42 / 0.2);
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		font-size: 0.78rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #2563eb;
	}

	h2,
	p {
		margin-top: 0;
	}

	.actions {
		display: flex;
		gap: 0.75rem;
		margin-top: 1rem;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.8rem 1.15rem;
		font: inherit;
		font-weight: 700;
		background: #2563eb;
		color: white;
		cursor: pointer;
	}

	button.secondary {
		background: #475569;
	}
</style>
