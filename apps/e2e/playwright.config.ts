/* SPDX-License-Identifier: GPL-3.0-or-later */

import { defineConfig, devices } from '@playwright/test'

const PORT = 4310

export default defineConfig({
  testDir: 'test',
  outputDir: 'report/artifacts',
  globalSetup: './src/setup/runTrain.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  reporter: [
    ['list'],
    ['./src/report/reporter.ts'],
    ['html', { outputFolder: 'report/html', open: 'never' }],
  ],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'iphone-webkit',
      use: { ...devices['iPhone 15'] },
    },
    {
      name: 'ipad-webkit',
      use: { ...devices['iPad Pro 11'] },
    },
    {
      name: 'ipad-landscape-webkit',
      use: { ...devices['iPad Pro 11 landscape'] },
    },
    {
      name: 'phone-chromium',
      use: { ...devices['Pixel 7'] },
      metadata: { cpuThrottle: 4 },
    },
    {
      name: 'desktop-chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer: {
    command: 'npx tsx ../sim/src/main.ts --busy',
    url: `http://localhost:${PORT}/api/status`,
    env: { PORT: String(PORT) },
    reuseExistingServer: !process.env.CI,
  },
})
