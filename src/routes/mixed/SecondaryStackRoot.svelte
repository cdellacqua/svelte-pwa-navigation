<script lang="ts">
	import StackSurface from '$lib/presentation/stack/surfaces/StackSurface.svelte';

	let {
		label,
		headline,
		body,
		accent
	}: {
		label: string;
		headline: string;
		body: string;
		accent: string;
	} = $props();
</script>

<StackSurface>
	<div class="screen" style={`--accent:${accent}`}>
		<section class="card">
			<p class="eyebrow">{label}</p>
			<h1>{headline}</h1>
			<p>{body}</p>
		</section>

		<section class="content-list">
			{#each Array.from({ length: 6 }, (_, index) => index + 1) as item (item)}
				<article>
					<h2>Independent stack note {item}</h2>
					<p>
						This tab owns a separate StackRouter instance even though it does not participate in the
						tab 1 push and overlay workflow.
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
	.content-list article {
		border-radius: 1.4rem;
		background: rgb(255 255 255 / 0.84);
		border: 1px solid color-mix(in srgb, var(--accent) 20%, white);
		box-shadow: 0 16px 32px rgb(15 23 42 / 0.08);
	}

	.card,
	.content-list article {
		padding: 1rem;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		font-size: 0.8rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--accent);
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

	.content-list {
		display: grid;
		gap: 0.9rem;
		margin-top: 1rem;
	}
</style>
