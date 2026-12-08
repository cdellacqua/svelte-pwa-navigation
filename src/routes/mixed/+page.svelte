<script lang="ts">
	import OverlayHost from '$lib/presentation/overlay/OverlayHost.svelte';
	import TabRouter from '$lib/presentation/tab/TabRouter.svelte';
	import FirstTab from './FirstTab.svelte';
	import SecondTab from './SecondTab.svelte';
	import ThirdTab from './ThirdTab.svelte';
	import TabBar from './TabBar.svelte';
	import BackgroundSurface from '$lib/presentation/overlay/surfaces/BackgroundSurface.svelte';

	type TabName = 'tab1' | 'tab2' | 'tab3';

	const tabs = [
		{ name: 'tab1', component: FirstTab, props: {} },
		{ name: 'tab2', component: SecondTab, props: {} },
		{ name: 'tab3', component: ThirdTab, props: {} }
	] as const satisfies ReadonlyArray<{
		name: TabName;
		component: typeof FirstTab;
		props: Record<string, never>;
	}>;
</script>

<svelte:head>
	<title>Mixed Router Demo</title>
	<meta
		name="description"
		content="OverlayHost containing a TabRouter with a StackRouter inside each tab."
	/>
</svelte:head>

<div class="app">
	<OverlayHost>
		<BackgroundSurface>
			<div class="page-shell">
				<section class="phone-frame">
					<TabRouter {tabs} initialTabName="tab1">
						{#snippet children({ tabIndex, goToTab })}
							<TabBar {tabIndex} {goToTab} />
						{/snippet}
					</TabRouter>
				</section>
			</div>
		</BackgroundSurface>
	</OverlayHost>
</div>

<style>
	:global(html),
	:global(body) {
		min-height: 100%;
	}

	:global(body) {
		margin: 0;
		font-family: 'Avenir Next', 'Segoe UI', sans-serif;
		background:
			radial-gradient(circle at top left, rgb(244 114 182 / 0.12), transparent 26%),
			radial-gradient(circle at bottom right, rgb(45 212 191 / 0.14), transparent 28%),
			linear-gradient(180deg, #faf7f1 0%, #ece7df 100%);
		color: #18212b;
	}

	/* Exactly the visible viewport: anything taller lets the page scroll under the status bar, and
	   the host has to match the content for sheets to reach its bottom edge. */
	.app {
		position: relative;
		block-size: 100dvh;
		overflow: hidden;
		/* Sheets pad their own content, so that their background reaches the bottom edge. */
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
		border: 1px solid rgb(15 23 42 / 0.08);
		background: linear-gradient(180deg, rgb(255 255 255 / 0.94), rgb(246 243 237 / 0.94));
		box-shadow: 0 28px 70px rgb(15 23 42 / 0.14);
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
