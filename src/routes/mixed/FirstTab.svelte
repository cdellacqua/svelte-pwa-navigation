<script lang="ts">
	import { TabSurface } from '$lib/index.js';
	import StackRouter from '$lib/presentation/stack/StackRouter.svelte';
	import FirstStackRoot from './FirstStackRoot.svelte';
</script>

<TabSurface>
	<div class="tab-screen tab-screen--one">
		<StackRouter entryPoint={FirstStackRoot} entryPointProps={{}} />
	</div>
</TabSurface>

<style>
	.tab-screen {
		position: absolute;
		inset: 0;
	}

	.tab-screen--one {
		background:
			radial-gradient(circle at top right, rgb(96 165 250 / 0.18), transparent 25%),
			linear-gradient(180deg, #f8fbff 0%, #ecf2f8 100%);
	}
</style>
