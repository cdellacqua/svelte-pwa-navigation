import type { Component } from 'svelte';

export type TabDefinition<
	TName extends string = string,
	T extends Record<string, unknown> = Record<string, never>
> = {
	name: TName;
	component: Component<T>;
	props: T;
};
