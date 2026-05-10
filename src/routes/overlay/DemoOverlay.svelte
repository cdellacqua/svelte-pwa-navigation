<script lang="ts">
	import { OverlaySurface } from '../../lib/index.js';

	type DemoOverlayResult = { role: 'later' } | { role: 'details' };

	let {
		title,
		body,
		done
	}: {
		title: string;
		body: string;
		done(v: DemoOverlayResult): void;
	} = $props();
	function chooseLater(): void {
		done({ role: 'later' });
	}

	function viewDetails(): void {
		done({ role: 'details' });
	}
</script>

<OverlaySurface>
	<div class="overlay-card">
		<p class="label">Overlay</p>
		<h2>{title}</h2>
		<p class="body">{body}</p>
		<div class="highlight">
			<p>This uses the full-overlay surface variant.</p>
			<p>It fades in place without the dialog scale treatment or the sheet drag affordance.</p>
		</div>
		<div class="actions">
			<button type="button" class="secondary" onclick={chooseLater}>Later</button>
			<button type="button" onclick={viewDetails}>View details</button>
		</div>
	</div>
</OverlaySurface>

<style>
	.overlay-card {
		min-height: 100%;
		padding: 2rem 1.5rem 2.5rem;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		background: linear-gradient(180deg, rgb(255 251 245 / 0.98) 0%, rgb(250 241 229 / 0.98) 100%);
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.4);
	}

	.overlay-card::before {
		content: '';
		flex: 1 1 auto;
		min-height: 4rem;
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
		font-size: 1.9rem;
	}

	.body {
		margin: 0 0 1rem;
		line-height: 1.6;
		color: #4a4034;
	}

	.highlight {
		padding: 1rem;
		border-radius: 1rem;
		background: rgb(255 255 255 / 0.55);
		border: 1px solid rgb(155 109 67 / 0.12);
	}

	.highlight p {
		margin: 0;
		line-height: 1.55;
	}

	.highlight p + p {
		margin-top: 0.35rem;
	}

	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}

	@media (max-width: 640px) {
		.overlay-card {
			padding: 1.5rem 1rem 2rem;
		}

		.actions {
			flex-direction: column;
		}

		button {
			width: 100%;
		}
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
</style>
