import type { BrowserContext } from '@playwright/test'

import { type FrameTiming, frameTiming } from '../metrics/frameTiming.ts'

const CARD =
  '<div class="card"><h2>Card</h2><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p></div>'

const REFERENCE_PAGE = `<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; font: 14px system-ui; background: #fafafa }
  header { position: sticky; top: 0; height: 56px; background: #eee }
  footer { position: fixed; right: 0; bottom: 0; left: 0; height: 64px; background: #eee }
  .card { margin: 12px; padding: 16px; border: 1px solid #ddd; border-radius: 12px; background: #fff }
</style>
<header></header>${CARD.repeat(40)}<footer></footer>`

const SCROLL_PX = 1500
const SCROLL_MS = 2000

const cache = new Map<string, FrameTiming>()

/**
 * Frame timing while scrolling a plain page with a sticky header and a fixed bottom bar, measured
 * once per project. WebKit on a desktop paints in software, so its frame times say more about the
 * machine than the page; budgets are set against this instead.
 * @param context A browser context of the project.
 * @param project The project's name.
 */
export async function referenceTiming(
  context: BrowserContext,
  project: string
): Promise<FrameTiming> {
  const cached = cache.get(project)
  if (cached) return cached
  const page = await context.newPage()
  await page.setContent(REFERENCE_PAGE)
  const intervals = await page.evaluate(
    ({ distance, duration }) =>
      new Promise<number[]>((resolve) => {
        const times: number[] = []
        const step = (time: number) => {
          times.push(time)
          const progress = Math.min(1, (time - times[0]) / duration)
          window.scrollTo(0, distance * progress)
          if (progress < 1) requestAnimationFrame(step)
          else resolve(times.slice(1).map((at, index) => at - times[index]))
        }
        requestAnimationFrame(step)
      }),
    { distance: SCROLL_PX, duration: SCROLL_MS }
  )
  await page.close()
  const timing = frameTiming(intervals)
  cache.set(project, timing)
  return timing
}
