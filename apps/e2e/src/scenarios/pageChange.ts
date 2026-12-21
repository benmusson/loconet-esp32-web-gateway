/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { CDPSession, Locator, Page, TestInfo } from '@playwright/test'

import { saveFrames } from '../capture/saveFrames.ts'
import { startCapture } from '../capture/startCapture.ts'
import { shiftSummary } from '../metrics/layoutShift.ts'
import { pixelSummary } from '../metrics/screenFrames.ts'
import { transitionSummary } from '../metrics/transition.ts'
import {
  type ProbeOptions,
  type Recording,
  startRecording,
  stopRecording,
} from '../probe/index.ts'

const SETTLED_MS = 1500
const SCROLLED_SHARE = 0.4

/** What a page change measured. */
export type PageChange = Awaited<ReturnType<typeof measurePageChange>>

/** How to make the page change and what to watch while it happens. */
export interface PageChangeSetup {
  page: Page
  cdp: CDPSession | null
  testInfo: TestInfo
  name: string
  link: Locator
  probe: ProbeOptions
  newDocument?: boolean
  capture?: boolean
}

const scrollDown = (page: Page) =>
  page.evaluate((share) => {
    const room = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo(0, Math.round(room * share))
  }, SCROLLED_SHARE)

async function record(
  setup: PageChangeSetup,
  tap: () => Promise<void>
): Promise<{ recording: Recording; tappedAt: number }> {
  const { page, probe, newDocument } = setup
  await startRecording(page, { ...probe, carryOver: newDocument })
  const tappedAt = newDocument
    ? 0
    : await page.evaluate(() => performance.now())
  await tap()
  if (newDocument) await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(SETTLED_MS)
  return { recording: await stopRecording(page), tappedAt }
}

/**
 * Scroll the current page part way down, tap a link and watch the change frame by frame: the
 * DOM on every animation frame and, unless capture is off, the pixels of every frame the
 * compositor produced. Frames worth a look are saved beside the test's results.
 * @param setup The page, the link and what to watch.
 */
export async function measurePageChange(setup: PageChangeSetup) {
  const { page, cdp, testInfo, name, link } = setup
  await scrollDown(page)
  await page.waitForTimeout(300)
  const capture = setup.capture === false ? null : await startCapture(page, cdp)
  const { recording, tappedAt } = await record(setup, () => link.click())
  const frames = (await capture?.stop()) ?? []
  const pixels = pixelSummary(frames)
  const saved = saveFrames(testInfo.outputPath(name), frames, [
    ...pixels.blankFrames,
    ...pixels.flashFrames,
  ])
  return {
    transition: transitionSummary(recording.samples, tappedAt),
    shifts: shiftSummary(recording.shifts, true),
    pixels,
    saved,
    supports: recording.supports,
  }
}
