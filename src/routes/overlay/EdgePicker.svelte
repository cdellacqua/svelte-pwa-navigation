<script lang="ts">
	import type { DragEdge } from '../../lib/index.js';

	let { edge = $bindable() }: { edge: DragEdge } = $props();

	const id = $props.id();
	const edges: DragEdge[] = ['bottom', 'top', 'left', 'right'];
</script>

<fieldset>
	<legend>Sheet edge</legend>
	{#each edges as option (option)}
		<label><input type="radio" name={id} value={option} bind:group={edge} />{option}</label>
	{/each}
</fieldset>

<style>
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		margin: 0;
		padding: 0.5rem 1rem 0.65rem;
		border: 1px solid rgb(97 71 45 / 0.16);
		border-radius: 1rem;
	}

	legend {
		padding: 0 0.4rem;
		font-size: 0.85rem;
		color: #8b5e34;
	}

	label {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	input {
		margin: 0;
		accent-color: #c96f3b;
	}
</style>
