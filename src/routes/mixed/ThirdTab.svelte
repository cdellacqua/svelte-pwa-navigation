<script lang="ts">
	import { TabSurface } from '$lib/index.js';
	import StackRouter from '$lib/presentation/stack/StackRouter.svelte';
	import SecondaryStackRoot from './SecondaryStackRoot.svelte';
</script>

<TabSurface>
	<div class="tab-screen tab-screen--three">
		<StackRouter
			entryPoint={SecondaryStackRoot}
			entryPointProps={{
				label: 'Tab 3',
				headline: 'Third tab stack',
				body: 'This third tab keeps a separate stack tree as well, confirming the hierarchy is overlay -> tabs -> stacks.',
				accent: '#b45309'
			}}
		/>
	</div>
</TabSurface>

<style>
	.tab-screen {
		position: absolute;
		inset: 0;
	}

	.tab-screen--three {
		background:
			radial-gradient(circle at top right, rgb(251 191 36 / 0.22), transparent 24%),
			linear-gradient(180deg, #fff9ef 0%, #f4ebdc 100%);
	}
</style>
