<script lang="ts">
	import OverlayHost from '$lib/presentation/overlay/OverlayHost.svelte';
	import DemoShell from './DemoShell.svelte';
</script>

<svelte:head>
	<title>OverlayHost Demo</title>
	<meta
		name="description"
		content="Interactive demo for OverlayHost and useOverlay in svelte-pwa-navigation."
	/>
</svelte:head>

<div class="app">
	<OverlayHost>
		{#snippet children({ stackIndex })}
			<DemoShell {stackIndex} />
		{/snippet}
	</OverlayHost>
</div>

<style>
	/* Exactly the visible viewport: the background scrolls inside it, so that scrolling can't move the
	   host and its overlays. */
	.app {
		position: relative;
		block-size: 100dvh;
		overflow: hidden;
	}
</style>
