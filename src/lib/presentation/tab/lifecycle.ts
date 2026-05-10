export type TabLifecyclePhaseMap = {
	beforeEnter: () => void;
	afterEnter: () => void;
	beforePause: () => void;
	afterPause: () => void;
	beforeResume: () => void;
	afterResume: () => void;
};

export type TabLifecyclePhase = keyof TabLifecyclePhaseMap;
