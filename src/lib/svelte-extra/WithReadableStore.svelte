<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { type Readable } from 'svelte/store';

	let {
		store,
		render
	}: {
		store: Readable<T>;
		render?: Snippet<[T]>;
	} = $props();
</script>

{@render render?.($store)}
