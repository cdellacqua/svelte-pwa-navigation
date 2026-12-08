<script lang="ts">
	import { onMount } from 'svelte';

	let { children } = $props();

	// Lets the e2e tests know that the page is interactive.
	onMount(() => {
		document.documentElement.dataset.hydrated = '';
	});
</script>

{@render children()}
