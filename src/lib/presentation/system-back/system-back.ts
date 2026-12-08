// Not in TypeScript's DOM lib yet.
type CloseWatcher = {
	onclose: (() => void) | null;
	destroy(): void;
};

type SystemBackHandler = {
	el: HTMLElement;
	onBack(): void;
};

const handlers = new Set<SystemBackHandler>();

// Browsers group the watchers created without a user activation in between, and a single back press
// closes the whole group (e.g. every entry of a `pushMany`). A lone watcher, replaced each time it
// closes, makes every press count as one step.
let watcher: CloseWatcher | null = null;

function makeCloseWatcher(): CloseWatcher | null {
	// Elsewhere the close request is the Escape key, which shouldn't pop a stack.
	if (!('CloseWatcher' in window) || !/android/i.test(navigator.userAgent)) {
		return null;
	}

	return new (window.CloseWatcher as new () => CloseWatcher)();
}

// Overlays are rendered after the content they cover and nested routers inside their parent, hence
// the last handler in document order is the one on top.
function topHandler(): SystemBackHandler | undefined {
	return Array.from(handlers).reduce<SystemBackHandler | undefined>(
		(top, handler) =>
			!top || top.el.compareDocumentPosition(handler.el) & Node.DOCUMENT_POSITION_FOLLOWING
				? handler
				: top,
		undefined
	);
}

function syncWatcher(): void {
	if (handlers.size === 0) {
		watcher?.destroy();
		watcher = null;
		return;
	}

	if (watcher) {
		return;
	}

	watcher = makeCloseWatcher();
	if (watcher) {
		watcher.onclose = () => {
			watcher = null;
			try {
				topHandler()?.onBack();
			} finally {
				syncWatcher();
			}
		};
	}
}

/** While at least one handler is registered, back presses don't reach the browser's history. */
export function registerSystemBackHandler(handler: SystemBackHandler): () => void {
	handlers.add(handler);
	syncWatcher();
	return () => {
		handlers.delete(handler);
		syncWatcher();
	};
}
