/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { CDPSession, Page } from '@playwright/test'

import { type Screencast, startScreencast } from '../cdp/screencast.ts'
import type { ScreenFrame } from '../metrics/screenFrames.ts'

function startScreenshots(page: Page): Screencast {
  const frames: ScreenFrame[] = []
  let capturing = true
  const loop = (async () => {
    while (capturing) {
      const png = await page
        .screenshot({ type: 'png', scale: 'css' })
        .catch(() => null)
      if (png) frames.push({ png, timestamp: Date.now() / 1000 })
    }
  })()
  return {
    stop: async () => {
      capturing = false
      await loop
      return frames
    },
  }
}

/**
 * Capture what is on screen until stopped: every compositor frame on Chromium, and screenshots as
 * fast as the browser takes them elsewhere.
 * @param page The page under test.
 * @param cdp The page's DevTools session, null outside Chromium.
 */
export const startCapture = (
  page: Page,
  cdp: CDPSession | null
): Promise<Screencast> =>
  cdp ? startScreencast(cdp) : Promise.resolve(startScreenshots(page))
