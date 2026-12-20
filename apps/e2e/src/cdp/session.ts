import type { CDPSession, Page } from '@playwright/test'

/**
 * A DevTools session on the page when the browser is Chromium, otherwise null.
 * @param page The page under test.
 */
export async function cdpFor(page: Page): Promise<CDPSession | null> {
  const browser = page.context().browser()
  if (browser?.browserType().name() !== 'chromium') return null
  return page.context().newCDPSession(page)
}
