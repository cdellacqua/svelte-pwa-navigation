import { getContext, setContext } from 'svelte';

const SYSTEM_BACK_SCOPE_CTX = Symbol('SystemBackScopeCtx');

/** Tells nested routers whether the tab or stack entry containing them is the current one. */
export type SystemBackScope = {
	readonly active: boolean;
};

export function setSystemBackScope(scope: SystemBackScope): void {
	setContext(SYSTEM_BACK_SCOPE_CTX, scope);
}

export function getSystemBackScope(): SystemBackScope {
	return getContext<SystemBackScope | undefined>(SYSTEM_BACK_SCOPE_CTX) ?? { active: true };
}
