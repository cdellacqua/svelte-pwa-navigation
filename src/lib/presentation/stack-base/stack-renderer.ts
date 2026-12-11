import type { Component } from 'svelte';
import type { DragEdge } from '../../gestures/index.js';
import type { DragOffset } from './context.ts';
import type { StackLifecyclePhaseMap } from './lifecycle.ts';

export type StackRendererEntry<T extends Record<string, unknown> = Record<string, unknown>> = {
	id: number;
	layerEl: HTMLDivElement | null;
	component: Component<T>;
	props: T;
	dismissible: boolean;
	draggableEl: HTMLElement | null;
	dragOffset: DragOffset | null;
	swipeBackZone: number | null;
	dismissEdge: DragEdge;
	lifecycleListeners: { [K in keyof StackLifecyclePhaseMap]?: Array<StackLifecyclePhaseMap[K]> };
	previouslyFocusedElement: HTMLElement | null;
};

export function getFocusedElement(): HTMLElement | null {
	if (typeof document === 'undefined') {
		return null;
	}
	if (!(document.activeElement instanceof HTMLElement)) {
		return null;
	}
	return document.activeElement as HTMLElement | null;
}

function isFocusableElement(element: HTMLElement): boolean {
	if (element.matches('[disabled], [inert], [aria-hidden="true"]')) {
		return false;
	}

	if (element.tabIndex < 0) {
		return false;
	}

	return element.getClientRects().length > 0;
}

export function focusElement(element: HTMLElement | null | undefined): void {
	element?.focus({ preventScroll: true });
}

export function getFocusableElements(container: HTMLElement): Array<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>(
			'a[href], area[href], button, input, select, textarea, iframe, summary, [contenteditable], [tabindex]'
		)
	).filter(isFocusableElement);
}

export function trapFocusIn(container: HTMLElement, event: KeyboardEvent): boolean {
	if (event.key !== 'Tab') {
		return false;
	}

	const focusableElements = getFocusableElements(container);
	if (focusableElements.length === 0) {
		focusElement(container);
		event.preventDefault();
		return true;
	}

	const activeElement = getFocusedElement();
	const activeIndex = activeElement ? focusableElements.indexOf(activeElement) : -1;
	const movingBackward = event.shiftKey;

	if (movingBackward) {
		if (activeElement === container || activeIndex === 0 || !container.contains(activeElement)) {
			focusElement(focusableElements.at(-1));
			event.preventDefault();
			return true;
		}

		return false;
	}

	if (activeElement === container || activeIndex === focusableElements.length - 1) {
		focusElement(focusableElements[0]);
		event.preventDefault();
		return true;
	}

	if (!container.contains(activeElement)) {
		focusElement(focusableElements[0]);
		event.preventDefault();
		return true;
	}

	return false;
}
