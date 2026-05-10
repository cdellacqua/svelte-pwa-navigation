<script>
	import StackRouter from '$lib/presentation/stack/StackRouter.svelte';
	import StackHomeScreen from './StackHomeScreen.svelte';
</script>

<div class="stack-demo">
	<StackRouter entryPoint={StackHomeScreen} entryPointProps={{}} />
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: 'Avenir Next', 'Segoe UI', sans-serif;
		background:
			radial-gradient(circle at top, rgb(190 227 248 / 0.45), transparent 30%),
			linear-gradient(180deg, #f8fbff 0%, #e6edf5 100%);
		color: #122033;
	}

	:global(html),
	:global(body) {
		min-height: 100%;
	}

	:global(body > div) {
		min-height: 100vh;
	}

	.stack-demo :global(*) {
		box-sizing: border-box;
	}
</style>
