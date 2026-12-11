const QUERY = '(prefers-reduced-motion: reduce)';

class ReducedMotion {
	#system = $state(false);
	#override = $state<boolean | null>(null);

	constructor() {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
			return;
		}

		const mediaQueryList = window.matchMedia(QUERY);
		this.#system = mediaQueryList.matches;
		mediaQueryList.addEventListener('change', (e) => {
			this.#system = e.matches;
		});
	}

	/** Whether the system asks for less motion. Always `false` while rendering on the server. */
	get system(): boolean {
		return this.#system;
	}

	/**
	 * Set it to `true` or `false` to reduce motion, or not, whatever the system's setting, e.g. from a
	 * setting of the app. `null`, the default, follows the system.
	 */
	get override(): boolean | null {
		return this.#override;
	}
	set override(v: boolean | null) {
		this.#override = v;
	}

	/** Whether to reduce motion: `override`, unless it's `null`, otherwise `system`. */
	get current(): boolean {
		return this.#override ?? this.#system;
	}
}

/**
 * Whether to reduce motion: surfaces fall back to their fading effect when `current` is `true` and
 * no `effect` is passed. It follows the `prefers-reduced-motion` media query, unless `override` is
 * set. It's reactive: read it in a `$derived` or in markup to follow changes.
 */
export const reducedMotion = new ReducedMotion();
