import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: process.env.KAOUTAR_CHROMIUM ? {
      executablePath: process.env.KAOUTAR_CHROMIUM,
      args: ['--no-sandbox'],
    } : {},
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
  },
});
