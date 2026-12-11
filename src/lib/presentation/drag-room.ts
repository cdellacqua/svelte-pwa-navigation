import type { DragEdge } from '../gestures/index.js';
import { EDGE_DIRECTION } from './overlay/edge.ts';

// Scroll positions can be off by a fraction of a pixel at either end.
const SCROLL_TOLERANCE = 2;

// How far the element can still scroll, revealing content, when dragged towards the edge.
function scrollRoom(el: HTMLElement, edge: DragEdge): number {
	const { axis, sign } = EDGE_DIRECTION[edge];
	const position = axis === 'y' ? el.scrollTop : el.scrollLeft;
	// Elements that don't scroll are at zero, which is also the start of those that do.
	if (edge === 'bottom') {
		return position;
	}

	const style = getComputedStyle(el);
	if (!/auto|scroll/.test(axis === 'y' ? style.overflowY : style.overflowX)) {
		return 0;
	}

	const range = axis === 'y' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
	// Right-to-left elements scroll from `-range` to zero.
	const min = axis === 'x' && style.direction === 'rtl' ? -range : 0;
	return sign === 1 ? position - min : min + range - position;
}

// Dragging sideways in these moves the caret, the text or the thumb of a range.
function usesHorizontalDrag(el: HTMLElement): boolean {
	return (
		el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el.isContentEditable
	);
}

/**
 * Whether a drag from `target` towards `edge` can move `surfaceEl`, rather than being the content's:
 * nothing between them scrolls that way or uses sideways drags for a horizontal edge.
 */
export function canDragTowards(
	surfaceEl: HTMLElement | null,
	edge: DragEdge,
	target: EventTarget | null
): boolean {
	if (!surfaceEl || !(target instanceof Node) || !surfaceEl.contains(target)) {
		return false;
	}

	let currentNode: Node | null = target;
	while (currentNode) {
		if (currentNode instanceof HTMLElement) {
			if (scrollRoom(currentNode, edge) > SCROLL_TOLERANCE) {
				return false;
			}

			if (EDGE_DIRECTION[edge].axis === 'x' && usesHorizontalDrag(currentNode)) {
				return false;
			}

			if (currentNode === surfaceEl) {
				return true;
			}
		}

		currentNode = currentNode.parentNode;
	}

	return false;
}
