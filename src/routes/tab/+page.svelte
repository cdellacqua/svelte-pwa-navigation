<script lang="ts">
	import TabRouter from '$lib/presentation/tab/TabRouter.svelte';
	import DemoShell from './DemoShell.svelte';
	import DiscoverTab from './DiscoverTab.svelte';
	import HomeTab from './HomeTab.svelte';
	import LibraryTab from './LibraryTab.svelte';

	type DemoTabName = 'home' | 'discover' | 'library';

	const tabs = [
		{ name: 'home', component: HomeTab, props: {} },
		{ name: 'discover', component: DiscoverTab, props: {} },
		{ name: 'library', component: LibraryTab, props: {} }
	] as const satisfies ReadonlyArray<{
		name: DemoTabName;
		component: typeof HomeTab;
		props: Record<string, never>;
	}>;
</script>

<svelte:head>
	<title>TabRouter Mobile Demo</title>
	<meta
		name="description"
		content="Mobile-style demo for TabRouter with three peer destinations and a fixed bottom tab bar."
	/>
</svelte:head>

<div class="tab-router-demo">
	<section class="tab-router-demo__hero">
		<p class="eyebrow">Demo Route</p>
		<h1>TabRouter as app-level navigation</h1>
		<p>
			This version treats tabs as peer destinations, closer to a mobile app shell than a drill-down
			workflow. Each tab is an independent screen, and the tab list stays fixed at the bottom of the
			frame.
		</p>
	</section>

	<section class="tab-router-demo__frame">
		<TabRouter {tabs} initialTabName="home">
			{#snippet children({ tabIndex, goToTab })}
				<DemoShell {tabIndex} {goToTab} />
			{/snippet}
		</TabRouter>
	</section>
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: 'Avenir Next', 'Segoe UI', sans-serif;
		background:
			radial-gradient(circle at top left, rgb(255 213 167 / 0.45), transparent 34%),
			radial-gradient(circle at bottom right, rgb(121 194 255 / 0.2), transparent 30%),
			linear-gradient(180deg, #f9f6ef 0%, #ece7dd 100%);
		color: #1d2128;
	}

	:global(html),
	:global(body) {
		min-height: 100%;
	}

	:global(body > div) {
		min-height: 100vh;
	}
	.tab-router-demo :global(*) {
		box-sizing: border-box;
	}

	.tab-router-demo {
		box-sizing: border-box;
		min-height: 100vh;
		padding: 2rem 1.25rem 3rem;
		display: grid;
		gap: 1.5rem;
		place-items: center;
	}

	.tab-router-demo__hero,
	.tab-router-demo__frame {
		inline-size: min(100%, 72rem);
	}

	.tab-router-demo__hero {
		border: 1px solid rgb(76 54 33 / 0.12);
		border-radius: 1.75rem;
		padding: 1.75rem;
		background: rgb(255 250 242 / 0.78);
		box-shadow: 0 20px 48px rgb(67 43 21 / 0.08);
		backdrop-filter: blur(10px);
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.8rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #8c6238;
	}

	h1,
	p {
		margin-top: 0;
	}

	h1 {
		margin-bottom: 0.75rem;
		font-size: clamp(2.6rem, 7vw, 4.8rem);
		line-height: 0.95;
	}

	p {
		line-height: 1.6;
		margin-bottom: 0;
	}

	.tab-router-demo__frame {
		position: relative;
		min-height: min(78vh, 48rem);
		max-width: 27rem;
		border-radius: 2rem;
		overflow: hidden;
		border: 1px solid rgb(31 41 55 / 0.1);
		background:
			linear-gradient(180deg, rgb(252 252 250 / 0.92), rgb(244 239 230 / 0.92)),
			linear-gradient(135deg, #fff7e8 0%, #e8f1ff 100%);
		box-shadow: 0 28px 60px rgb(24 32 44 / 0.14);
	}

	@media (max-width: 720px) {
		.tab-router-demo {
			padding-inline: 0.85rem;
		}

		.tab-router-demo__hero {
			padding: 1.35rem;
		}

		.tab-router-demo__frame {
			min-height: 36rem;
			border-radius: 1.5rem;
		}
	}
</style>
