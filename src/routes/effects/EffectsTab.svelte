<script lang="ts">
	import { StackRouter, TabSurface } from '$lib/index.js';
	import { cube } from './effects.js';
	import EffectsRoot from './EffectsRoot.svelte';

	let { title, hue }: { title: string; hue: number } = $props();
</script>

<TabSurface effect={cube}>
	<div class="tab" style:--hue={hue}>
		<StackRouter entryPoint={EffectsRoot} entryPointProps={{ title }} />
	</div>
</TabSurface>

<style>
	.tab {
		position: absolute;
		inset: 0;
	}
</style>
