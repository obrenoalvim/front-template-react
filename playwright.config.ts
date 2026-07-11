import { defineConfig } from '@playwright/test';

const CI = !!process.env.CI;

export default defineConfig({
  workers: 1,
  webServer: {
    command: CI ? 'npm run build && npm run preview -- --port 4173' : 'npm run dev -- --port 5173',
    port: CI ? 4173 : 5173,
    reuseExistingServer: !CI,
  },
  use: { baseURL: `http://localhost:${CI ? 4173 : 5173}` },
  testMatch: '**/*.e2e.{ts,js}',
});
