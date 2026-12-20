import type { CDPSession, Page } from '@playwright/test'

/** How to scroll. */
export interface ScrollGesture {
  distance: number
  speed: number
  touch: boolean
}

const FRAME_MS = 1000 / 60
const SETTLE_MS = 250

const viewport = (page: Page) =>
  page.viewportSize() ?? { width: 390, height: 800 }

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function swipe(cdp: CDPSession, page: Page, gesture: ScrollGesture) {
  const { width, height } = viewport(page)
  const stroke = Math.round(height * 0.6)
  const direction = Math.sign(gesture.distance)
  const step = (gesture.speed * FRAME_MS) / 1000
  const x = Math.round(width / 2)
  let left = Math.abs(gesture.distance)
  while (left > 0) {
    const length = Math.min(stroke, left)
    const from = direction > 0 ? height * 0.8 : height * 0.2
    const touch = (y: number) => [{ x, y: Math.round(y) }]
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: touch(from),
    })
    for (let moved = step; moved < length + step; moved += step) {
      const y = from - direction * Math.min(moved, length)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: touch(y),
      })
      await pause(FRAME_MS)
    }
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    left -= length
  }
}

async function synthesize(cdp: CDPSession, page: Page, gesture: ScrollGesture) {
  const { width, height } = viewport(page)
  await cdp.send('Input.synthesizeScrollGesture', {
    x: Math.round(width / 2),
    y: Math.round(height / 2),
    yDistance: -gesture.distance,
    speed: gesture.speed,
    gestureSourceType: 'mouse',
  })
}

const glide = (page: Page, gesture: ScrollGesture) =>
  page.evaluate(
    ({ distance, speed }) =>
      new Promise<void>((resolve) => {
        const from = window.scrollY
        const duration = (Math.abs(distance) / speed) * 1000
        let started: number | null = null
        const step = (time: number) => {
          started ??= time
          const progress = Math.min(1, (time - started) / duration)
          window.scrollTo(0, from + distance * progress)
          if (progress < 1) requestAnimationFrame(step)
          else resolve()
        }
        requestAnimationFrame(step)
      }),
    gesture
  )

/**
 * Wait until the page has stopped scrolling.
 * @param page The page under test.
 */
export async function settleScroll(page: Page): Promise<void> {
  let last = await page.evaluate(() => window.scrollY)
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(SETTLE_MS)
    const now = await page.evaluate(() => window.scrollY)
    if (now === last) return
    last = now
  }
}

/**
 * Scroll the page the way a person would. On Chromium phones a finger swipes in strokes, letting
 * go at speed so the page flings, and on Chromium desktops a synthesized wheel gesture scrolls,
 * both on the compositor. Playwright cannot swipe or wheel mobile WebKit, so there the page glides
 * at the same speed from script, one step per frame.
 * @param page The page under test.
 * @param cdp The page's DevTools session, null outside Chromium.
 * @param gesture How far down (negative for up), how fast and with what.
 */
export async function scrollPage(
  page: Page,
  cdp: CDPSession | null,
  gesture: ScrollGesture
): Promise<void> {
  if (cdp && gesture.touch) await swipe(cdp, page, gesture)
  else if (cdp) await synthesize(cdp, page, gesture)
  else await glide(page, gesture)
  await settleScroll(page)
}
