<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		eyebrow,
		title,
		body,
		depth,
		children,
		result
	}: {
		eyebrow: string;
		title: string;
		body: string;
		depth: number;
		children?: Snippet;
		result?: unknown;
	} = $props();
</script>

<div class="frame">
	<section class="hero-card">
		<p class="eyebrow">{eyebrow}</p>
		<h1>{title}</h1>
		<p class="body-copy">{body}</p>
		<div class="meta-grid">
			<article>
				<h2>Depth</h2>
				<p>{depth}</p>
			</article>
			<article>
				<h2>Result</h2>
				<p>{JSON.stringify(result)}</p>
			</article>
		</div>
		<div class="slot-area">
			{@render children?.()}
		</div>
	</section>
</div>

<style>
	.frame {
		block-size: 100%;
		overflow-y: auto;
		overscroll-behavior-y: contain;
		padding: 2rem 1.25rem 3rem;
		display: grid;
		/* Don't let wide content stretch the column past the padding. */
		grid-template-columns: minmax(0, 1fr);
		place-items: center;
	}

	.hero-card {
		width: min(56rem, 100%);
		border: 1px solid rgb(40 74 122 / 0.14);
		border-radius: 1.75rem;
		background: rgb(255 255 255 / 0.86);
		box-shadow: 0 20px 60px rgb(27 55 97 / 0.12);
		backdrop-filter: blur(8px);
		padding: 1.75rem;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.82rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #3b6d9a;
	}

	h1,
	h2,
	p {
		margin-top: 0;
	}

	h1 {
		margin-bottom: 0.75rem;
		font-size: clamp(2.4rem, 7vw, 4.5rem);
		line-height: 0.95;
	}

	.body-copy {
		margin-bottom: 1.25rem;
		font-size: 1.05rem;
		line-height: 1.65;
	}

	.meta-grid {
		display: grid;
		gap: 1rem;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin-bottom: 1.25rem;
	}

	.meta-grid article {
		padding: 1rem;
		border-radius: 1.1rem;
		background: rgb(235 244 255 / 0.8);
	}

	.meta-grid h2 {
		margin-bottom: 0.4rem;
		font-size: 0.95rem;
	}

	.meta-grid p {
		margin-bottom: 0;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.slot-area {
		display: grid;
		gap: 0.9rem;
	}

	@media (max-width: 720px) {
		.frame {
			padding-inline: 0.75rem;
		}

		.hero-card {
			padding: 1.25rem;
		}

		.meta-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
