import { defineConfig } from '@playwright/test';

// Requiere el backend corriendo en :3000. El frontend se levanta solo con "npm run dev".
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:5173', screenshot: 'only-on-failure', channel: process.env.PW_CHANNEL || undefined },
  webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true },
});
