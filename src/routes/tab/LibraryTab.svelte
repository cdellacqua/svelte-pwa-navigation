<script lang="ts">
	import { getTabCtx, TabSurface } from '../../lib/index.js';

	const tab = getTabCtx<'home' | 'discover' | 'library'>();
</script>

<TabSurface>
	<section class="tab-screen tab-screen--library">
		<div class="panel">
			<p class="eyebrow">Library</p>
			<h2>Your saved and recent items</h2>
			<p>
				This destination stands on its own: downloads, saved collections, and recent history all
				live here without pretending to be a deeper level than the other tabs.
			</p>
			<ul>
				<li>Downloads ready for offline playback</li>
				<li>Saved playlists synced across devices</li>
				<li>Recent views available for quick resume</li>
			</ul>
			<p class="context-note">Context says this tab is at index {tab.targetTabIndex}.</p>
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

	.tab-screen--library {
		background:
			radial-gradient(circle at top right, rgb(251 191 36 / 0.2), transparent 24%),
			linear-gradient(180deg, #fff9ed 0%, #f4ead8 100%);
	}

	.panel {
		max-width: 36rem;
		padding: 1.4rem;
		border-radius: 1.4rem;
		background: rgb(255 255 255 / 0.82);
		border: 1px solid rgb(180 124 47 / 0.18);
		box-shadow: 0 18px 32px rgb(94 63 17 / 0.08);
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		font-size: 0.78rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #a16207;
	}

	h2,
	p,
	ul {
		margin-top: 0;
	}

	h2 {
		margin-bottom: 0.65rem;
		font-size: clamp(2rem, 4.5vw, 3.1rem);
		line-height: 0.98;
	}

	p,
	li {
		line-height: 1.55;
	}

	ul {
		padding-left: 1.2rem;
		margin-bottom: 1.2rem;
	}

	.context-note {
		margin-bottom: 0;
		font-weight: 700;
		color: #8a5a17;
	}
</style>
