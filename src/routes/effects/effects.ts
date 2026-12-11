// Wild transitions, to show what `effect` can do. Each pivots around a point of its element by
// moving the point to the element's center, turning, and moving it back: percentages of a
// translation are of the element's own size, so they need no `transform-origin`.
import {
	clamp,
	sheetSlide,
	type DialogSurfaceEffect,
	type SheetSurfaceEffect,
	type StackSurfaceEffect,
	type TabSurfaceEffect
} from '$lib/index.js';

/** Each tab is a face of a cube that turns around its vertical axis. */
export const cube: TabSurfaceEffect = {
	style(offset) {
		const distance = Math.abs(offset);
		if (distance >= 1) {
			return { opacity: 0 };
		}

		// A face turns around the edge it shares with the other face: its left edge when it's on the
		// right, its right edge when it's on the left.
		const edge = offset > 0 ? -50 : 50;
		return {
			transform:
				offset === 0
					? undefined
					: `perspective(1600px) translateX(${offset * 100 + edge}%) rotateY(${offset * 90}deg) translateX(${-edge}%)`,
			// Shading: the face that turns away gets darker.
			opacity: 1 - distance * 0.35
		};
	}
};

/** Screens swing in around the bottom-left corner, like a door lying on its side. */
export const cornerPivot: StackSurfaceEffect = {
	style(offset) {
		const progress = 1 - clamp(offset, 0, 1);
		// A covered screen leans back the other way.
		const angle = offset > 0 ? offset * 90 : Math.max(offset, -1) * 8;
		return {
			panel: {
				transform:
					angle === 0 ? undefined : `translate(-50%, 50%) rotate(${angle}deg) translate(50%, -50%)`,
				opacity: offset < 0 ? 1 - Math.min(-offset, 1) * 0.4 : 1
			},
			backdrop: { opacity: progress }
		};
	},
	// Keeps the grabbed point under the finger. The point is `fx` to the right of the corner and `h`
	// above it: turning the screen by `θ` moves it right by `h·sinθ + fx·cosθ − fx`. With
	// `h = R·cosφ` and `fx = R·sinφ`, that's `R·sin(θ + φ) − fx`, so a finger `distance` to the right
	// takes `θ = asin((distance + fx) / R) − φ`. The point is farthest right at `θ = 90° − φ`: past
	// that, the screen stays put.
	dragOffset({ distance, grab, size }) {
		const fx = grab.x;
		const h = size.height - grab.y;
		const radius = Math.hypot(fx, h);
		if (radius === 0) {
			return 0;
		}

		const phi = Math.atan2(fx, h);
		const theta = Math.asin(Math.min((distance + fx) / radius, 1)) - phi;
		return theta / (Math.PI / 2);
	}
};

/**
 * The sheet is a rigid page hinged on the bottom of the screen: it lies flat, away from the viewer,
 * and flips up. Sheets on the other edges slide as usual.
 */
export const pageFlip: SheetSurfaceEffect = {
	style(offset, edge) {
		if (edge !== 'bottom') {
			return sheetSlide.style(offset, edge);
		}

		const progress = 1 - clamp(offset, 0, 1);
		const backdrop = { opacity: progress };
		if (offset > 0) {
			return {
				panel: {
					transform: `perspective(1200px) translateY(50%) rotateX(${offset * 90}deg) translateY(-50%)`,
					// Edge-on, it's a line: fade it, rather than show it.
					opacity: clamp(progress * 3, 0, 1)
				},
				backdrop
			};
		}

		// A covered sheet falls back a little.
		const covered = Math.min(-offset, 1);
		return {
			panel:
				covered === 0
					? undefined
					: {
							transform: `perspective(1200px) translateY(50%) rotateX(${covered * 12}deg) translateY(-50%)`
						},
			backdrop
		};
	}
};

/** The dialog spins in like a front page in an old film. */
export const newspaper: DialogSurfaceEffect = {
	style(offset) {
		const progress = 1 - clamp(offset, 0, 1);
		return {
			panel: {
				transform:
					progress === 1
						? undefined
						: `rotate(${(1 - progress) * 720}deg) scale(${0.5 + progress * 0.5})`,
				opacity: progress
			},
			backdrop: { opacity: progress }
		};
	}
};
