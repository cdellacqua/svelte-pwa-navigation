<script lang="ts">
	import { TabSurface } from '$lib/index.js';
	import StackRouter from '$lib/presentation/stack/StackRouter.svelte';
	import SecondaryStackRoot from './SecondaryStackRoot.svelte';
</script>

<TabSurface>
	<div class="tab-screen tab-screen--two">
		<StackRouter
			entryPoint={SecondaryStackRoot}
			entryPointProps={{
				label: 'Tab 2',
				headline: 'Second tab stack',
				body: 'This tab has its own StackRouter instance mounted independently from the first tab workflow.',
				accent: '#0f766e'
			}}
		/>
	</div>
</TabSurface>

<style>
	.tab-screen {
		position: absolute;
		inset: 0;
	}

	.tab-screen--two {
		background:
			radial-gradient(circle at top left, rgb(45 212 191 / 0.2), transparent 26%),
			linear-gradient(180deg, #f2fbfa 0%, #e4f1ef 100%);
	}
</style>
