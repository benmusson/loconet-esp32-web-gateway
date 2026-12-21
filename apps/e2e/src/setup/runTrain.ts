/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { FullConfig } from '@playwright/test'

const send = (base: string, path: string) =>
  fetch(new URL(path, base), { method: 'POST' })

/**
 * Start the simulated timetable before the tests, so every page has a live train and live
 * traffic, and stop the train afterwards.
 * @param config The Playwright config, for the apps' address.
 */
export default async function runTrain(config: FullConfig) {
  const base = config.projects[0]?.use.baseURL ?? 'http://localhost:4310'
  const started = await send(base, '/api/train/start')
  if (!started.ok)
    throw new Error(`Could not start the timetable: ${started.status}`)
  return async () => {
    await send(base, '/api/train/stop')
  }
}
