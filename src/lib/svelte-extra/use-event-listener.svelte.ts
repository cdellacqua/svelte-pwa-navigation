type EventHandlerTarget = EventTarget | null | undefined;

type ResolvedTarget<TTarget extends EventTarget> = TTarget | null | undefined;

export function useEventListener<EventName extends keyof HTMLElementEventMap & string>(
	resolveTarget: () => ResolvedTarget<HTMLElement>,
	type: EventName,
	resolveHandler: () => ((event: HTMLElementEventMap[EventName]) => void) | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener<EventName extends keyof SVGElementEventMap & string>(
	resolveTarget: () => ResolvedTarget<SVGElement>,
	type: EventName,
	resolveHandler: () => ((event: SVGElementEventMap[EventName]) => void) | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener<EventName extends keyof DocumentEventMap & string>(
	resolveTarget: () => ResolvedTarget<Document>,
	type: EventName,
	resolveHandler: () => ((event: DocumentEventMap[EventName]) => void) | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener<EventName extends keyof WindowEventMap & string>(
	resolveTarget: () => ResolvedTarget<Window>,
	type: EventName,
	resolveHandler: () => ((event: WindowEventMap[EventName]) => void) | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener<EventName extends keyof MediaQueryListEventMap & string>(
	resolveTarget: () => ResolvedTarget<MediaQueryList>,
	type: EventName,
	resolveHandler: () => ((event: MediaQueryListEventMap[EventName]) => void) | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener<EventName extends keyof GlobalEventHandlersEventMap & string>(
	resolveTarget: () => ResolvedTarget<MathMLElement>,
	type: EventName,
	resolveHandler: () =>
		| ((event: GlobalEventHandlersEventMap[EventName]) => void)
		| null
		| undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener(
	resolveTarget: () => EventHandlerTarget,
	type: string,
	resolveHandler: () => EventListener | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void;
export function useEventListener(
	resolveTarget: () => EventHandlerTarget,
	type: string,
	resolveHandler: () => EventListener | null | undefined,
	options?: boolean | AddEventListenerOptions,
	disable?: () => boolean
): void {
	$effect(() => {
		if (disable?.() ?? false) {
			return;
		}

		const target = resolveTarget();
		const handler = resolveHandler();
		if (!target || !handler) {
			return;
		}

		target.addEventListener(type, handler, options);
		return () => {
			target.removeEventListener(type, handler, options);
		};
	});
}
