/** What a surface's effect sets on one of its elements. */
export type SurfaceStyle = { transform?: string; opacity?: number };

/** What a surface's effect sets on a surface with a panel in front of a backdrop. */
export type PanelSurfaceStyle = { panel?: SurfaceStyle; backdrop?: SurfaceStyle };
