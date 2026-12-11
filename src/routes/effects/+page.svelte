<script lang="ts">
	import { BackgroundSurface, OverlayHost, TabRouter } from '$lib/index.js';
	import EffectsTab from './EffectsTab.svelte';

	const tabs = [
		{ name: 'first', component: EffectsTab, props: { title: 'First tab', hue: 200 } },
		{ name: 'second', component: EffectsTab, props: { title: 'Second tab', hue: 330 } }
	] as const;
</script>

<svelte:head>
	<title>Effects Demo</title>
	<meta
		name="description"
		content="Tabs, stacks, sheets and dialogs with custom transitions, made with each surface's effect."
	/>
</svelte:head>

<div class="app">
	<OverlayHost>
		<BackgroundSurface>
			<div class="page-shell">
				<section class="phone-frame">
					<TabRouter {tabs} initialTabName="first">
						{#snippet children({ tabIndex, goToTab })}
							<nav aria-label="Effects demo tabs">
								{#each tabs as tab, index (tab.name)}
									<button
										type="button"
										aria-current={Math.round(tabIndex) === index ? 'page' : undefined}
										onclick={() => goToTab(tab.name)}
									>
										{tab.props.title}
									</button>
								{/each}
							</nav>
						{/snippet}
					</TabRouter>
				</section>
			</div>
		</BackgroundSurface>
	</OverlayHost>
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: 'Avenir Next', 'Segoe UI', sans-serif;
		background: #1e1b2e;
		color: #18212b;
	}

	.app {
		position: relative;
		block-size: 100dvh;
		overflow: hidden;
		--overlay-bottom-inset: 0px;
	}

	.page-shell {
		box-sizing: border-box;
		min-height: 100dvh;
		display: grid;
		place-items: center;
		padding: 1.5rem;
	}

	.phone-frame {
		box-sizing: border-box;
		position: relative;
		inline-size: min(100%, 27rem);
		block-size: min(85dvh, 52rem);
		border-radius: 2rem;
		overflow: hidden;
		/* What's seen behind the cube's faces as they turn */
		background: #0f0d1a;
		box-shadow: 0 28px 70px rgb(0 0 0 / 0.4);
	}

	nav {
		position: absolute;
		inset: auto 0.75rem 0.75rem;
		z-index: 3;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.45rem;
		padding: 0.45rem;
		border-radius: 1.25rem;
		background: rgb(255 255 255 / 0.8);
		backdrop-filter: blur(12px);
	}

	button {
		border: 0;
		border-radius: 0.95rem;
		padding: 0.8rem;
		font: inherit;
		font-weight: 700;
		background: transparent;
		color: #475569;
		cursor: pointer;
	}

	button[aria-current] {
		background: #18212b;
		color: white;
	}

	@media (max-width: 720px) {
		.page-shell {
			padding: 0.75rem;
		}

		.phone-frame {
			block-size: min(100dvh - 1.5rem, 52rem);
			border-radius: 1.5rem;
		}
	}
</style>
