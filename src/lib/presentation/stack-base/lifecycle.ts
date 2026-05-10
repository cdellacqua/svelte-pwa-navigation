export type StackLifecyclePhaseMap = {
	beforeEnter: () => void;
	afterEnter: () => void;
	beforeExit: (returnValue?: unknown) => void;
	afterExit: (returnValue?: unknown) => void;
	beforePause: () => void;
	afterPause: () => void;
	beforeResume: (returnValue?: unknown) => void;
	afterResume: (returnValue?: unknown) => void;
};

export type StackLifecyclePhase = keyof StackLifecyclePhaseMap;
