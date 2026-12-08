import { defineConfig, devices } from '@playwright/test';

const port = 4183;

export default defineConfig({
	testDir: 'tests/e2e',
	forbidOnly: !!process.env.CI,
	use: {
		baseURL: `http://localhost:${port}`,
		trace: 'retain-on-failure'
	},
	projects: [
		{
			name: 'android',
			testMatch: '**/*.android.spec.ts',
			// Chromium with Android's user agent, viewport and touch support.
			use: devices['Pixel 7']
		},
		{
			name: 'desktop',
			testMatch: '**/*.desktop.spec.ts',
			use: devices['Desktop Chrome']
		}
	],
	webServer: {
		command: `npx vite build && npx vite preview --port ${port} --strictPort`,
		port,
		timeout: 120_000
	}
});
