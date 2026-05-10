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

<OverlayHost>
	{#snippet children({ stackIndex })}
		<DemoShell {stackIndex} />
	{/snippet}
</OverlayHost>
