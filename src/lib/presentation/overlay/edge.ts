import type { DragEdge, Vec2D } from '../../gestures/index.js';

type EdgeDirection = {
	readonly axis: keyof Vec2D;
	/** The direction along the axis in which a surface at this edge leaves. */
	readonly sign: 1 | -1;
};

export const EDGE_DIRECTION: Readonly<Record<DragEdge, EdgeDirection>> = {
	bottom: { axis: 'y', sign: 1 },
	top: { axis: 'y', sign: -1 },
	left: { axis: 'x', sign: -1 },
	right: { axis: 'x', sign: 1 }
};

/** How far `vec` goes towards the edge; negative if it goes away from it. */
export function towardsEdge(edge: DragEdge, vec: Vec2D): number {
	const { axis, sign } = EDGE_DIRECTION[edge];
	return sign * vec[axis];
}
