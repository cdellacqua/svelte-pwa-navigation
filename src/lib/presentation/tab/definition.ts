import type { Component } from 'svelte';

export type TabDefinition<
	TName extends string = string,
	T extends Record<string, unknown> = Record<string, never>
> = {
	name: TName;
	component: Component<T>;
	props: T;
};

/**
 * A tab whose component takes any props. A component's props are contravariant, so no narrower type
 * accepts components with required props: `MatchingTabs` checks each tab's props instead.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyTabDefinition = TabDefinition<string, any>;

type PropsOf<C> = C extends Component<infer T> ? T : never;

/** The tabs, each with the props of its own component. */
export type MatchingTabs<Tabs extends readonly AnyTabDefinition[]> = {
	readonly [K in keyof Tabs]: TabDefinition<Tabs[K]['name'], PropsOf<Tabs[K]['component']>>;
};
