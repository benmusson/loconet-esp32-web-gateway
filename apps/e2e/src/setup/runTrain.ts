import type { FullConfig } from '@playwright/test'

const send = (base: string, path: string) =>
  fetch(new URL(path, base), { method: 'POST' })

/**
 * Start the simulated show before the tests, so every page has a live train and live traffic to
 * show, and stop it afterwards.
 * @param config The Playwright config, for the apps' address.
 */
export default async function runTrain(config: FullConfig) {
  const base = config.projects[0]?.use.baseURL ?? 'http://localhost:4310'
  await send(base, '/api/train/start')
  return async () => {
    await send(base, '/api/train/stop')
  }
}
