import type { CDPSession } from '@playwright/test'

/**
 * Slow the page's main thread down, like a mid-range phone.
 * @param cdp The page's DevTools session.
 * @param rate How many times slower, 1 for full speed.
 */
export const throttleCpu = (cdp: CDPSession, rate: number) =>
  cdp.send('Emulation.setCPUThrottlingRate', { rate })
