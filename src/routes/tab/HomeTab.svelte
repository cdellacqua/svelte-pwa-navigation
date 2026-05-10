<script lang="ts">
	import { getTabCtx, TabSurface } from '../../lib/index.js';

	const tab = getTabCtx<'home' | 'discover' | 'library'>();
</script>

<TabSurface>
	<section class="tab-screen tab-screen--home">
		<div class="hero-panel">
			<p class="eyebrow">Home</p>
			<h2>Your daily mix</h2>
			<p>
				This screen acts like a landing feed: one destination among peers, not a step in a workflow.
				The tab context still tells the screen where it sits in the router.
			</p>
		</div>

		<div class="stats-grid">
			<article>
				<h3>Active tab</h3>
				<p>{tab.tabName ?? 'home'}</p>
			</article>
			<article>
				<h3>Resolved index</h3>
				<p>{tab.targetTabIndex}</p>
			</article>
			<article>
				<h3>Tab names</h3>
				<p>{tab.tabNames.join(' / ')}</p>
			</article>
		</div>

		<div class="feed-grid">
			<article>
				<h3>Recommended now</h3>
				<p>Fresh releases, unfinished watch-later picks, and local channel highlights.</p>
			</article>
			<article>
				<h3>Continue watching</h3>
				<p>
					Resume the long-form deep dive you paused last night without leaving this destination.
				</p>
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

	.tab-screen--home {
		background:
			radial-gradient(circle at top right, rgb(244 114 182 / 0.16), transparent 24%),
			radial-gradient(circle at left center, rgb(59 130 246 / 0.12), transparent 28%),
			linear-gradient(180deg, #fffaf2 0%, #f5eee3 100%);
	}

	.hero-panel,
	.stats-grid article,
	.feed-grid article {
		border-radius: 1.4rem;
		background: rgb(255 255 255 / 0.8);
		border: 1px solid rgb(148 163 184 / 0.2);
		box-shadow: 0 16px 32px rgb(15 23 42 / 0.07);
	}

	.hero-panel {
		padding: 1.4rem;
	}

	.eyebrow {
		margin: 0 0 0.4rem;
		font-size: 0.8rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #a16207;
	}

	h2,
	h3,
	p {
		margin-top: 0;
	}

	h2 {
		margin-bottom: 0.6rem;
		font-size: clamp(2rem, 5vw, 3.25rem);
		line-height: 0.95;
	}

	p {
		line-height: 1.55;
	}

	.stats-grid {
		margin-top: 1rem;
		display: grid;
		gap: 1rem;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.stats-grid article {
		padding: 1rem;
	}

	.feed-grid {
		margin-top: 1rem;
		display: grid;
		gap: 1rem;
	}

	.feed-grid article {
		padding: 1rem;
	}

	.stats-grid h3 {
		font-size: 0.95rem;
		margin-bottom: 0.35rem;
	}

	.stats-grid p {
		margin-bottom: 0;
	}

	@media (max-width: 720px) {
		.stats-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
