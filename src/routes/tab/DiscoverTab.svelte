<script lang="ts">
	import { TabSurface } from '../../lib/index.js';
</script>

<TabSurface>
	<section class="tab-screen tab-screen--discover">
		<header>
			<p class="eyebrow">Discover</p>
			<h2>Explore what is trending now</h2>
		</header>

		<div class="timeline">
			<article>
				<span>Music</span>
				<div>
					<h3>Live sessions picking up momentum</h3>
					<p>Genre clusters and creator highlights feel like their own browsing destination.</p>
				</div>
			</article>
			<article>
				<span>Tech</span>
				<div>
					<h3>Explainers rising this afternoon</h3>
					<p>Independent tab screens can keep their own scroll and content rhythm.</p>
				</div>
			</article>
			<article>
				<span>Gaming</span>
				<div>
					<h3>Clips, speedruns, and patch breakdowns</h3>
					<p>
						The router only swaps peer destinations; it is not pretending these are nested steps.
					</p>
				</div>
			</article>
		</div>
	</section>
</TabSurface>

<style>
	.tab-screen {
		block-size: 100%;
		padding: 4.25rem 1rem 6.25rem;
		box-sizing: border-box;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior-y: contain;
	}

	.tab-screen--discover {
		background:
			radial-gradient(circle at top left, rgb(45 212 191 / 0.18), transparent 26%),
			linear-gradient(180deg, #f2fbfa 0%, #e1f0ef 100%);
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.78rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #0f766e;
	}

	h2,
	h3,
	p {
		margin-top: 0;
	}

	h2 {
		font-size: clamp(2rem, 4vw, 3rem);
		line-height: 1;
		margin-bottom: 1rem;
	}

	.timeline {
		display: grid;
		gap: 0.85rem;
	}

	.timeline article {
		display: grid;
		grid-template-columns: 4.5rem 1fr;
		gap: 0.9rem;
		padding: 1rem;
		border-radius: 1.3rem;
		background: rgb(255 255 255 / 0.78);
		border: 1px solid rgb(15 118 110 / 0.14);
		box-shadow: 0 16px 28px rgb(15 23 42 / 0.06);
	}

	.timeline span {
		font-weight: 700;
		color: #0f766e;
	}

	.timeline h3 {
		margin-bottom: 0.35rem;
		font-size: 1.05rem;
	}

	.timeline p {
		margin-bottom: 0;
		line-height: 1.55;
	}
</style>
