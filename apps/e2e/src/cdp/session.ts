/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { CDPSession, Page } from '@playwright/test'

/**
 * A DevTools session on the page when the browser is Chromium, otherwise null.
 * @param page The page under test.
 * @param cpuSlowdown How many times slower to run the page's main thread, 1 for full speed.
 */
export async function cdpFor(
  page: Page,
  cpuSlowdown: number
): Promise<CDPSession | null> {
  const browser = page.context().browser()
  if (browser?.browserType().name() !== 'chromium') return null
  const cdp = await page.context().newCDPSession(page)
  if (cpuSlowdown > 1) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuSlowdown })
  }
  return cdp
}
