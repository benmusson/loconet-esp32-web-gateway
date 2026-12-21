/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Page } from '@playwright/test'

import type { Probe, ProbeOptions, Recording } from './types.ts'

export { installProbe } from './installProbe.ts'
export * from './types.ts'

type ProbedWindow = Window & { __smooth: Probe }

/**
 * Start recording frames in the page.
 * @param page The page under test.
 * @param options What to sample on each frame.
 */
export const startRecording = (page: Page, options: ProbeOptions = {}) =>
  page.evaluate(
    (next) => (window as unknown as ProbedWindow).__smooth.start(next),
    options
  )

/**
 * Stop recording and fetch what was recorded.
 * @param page The page under test.
 */
export const stopRecording = (page: Page): Promise<Recording> =>
  page.evaluate(() => (window as unknown as ProbedWindow).__smooth.stop())
