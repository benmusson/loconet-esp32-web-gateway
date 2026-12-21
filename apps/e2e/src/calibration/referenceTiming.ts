/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { BrowserContext } from '@playwright/test'

import { glide } from '../gestures/scroll.ts'
import { type FrameTiming, frameTiming } from '../metrics/frameTiming.ts'
import { deltas } from '../metrics/stats.ts'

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
const SCROLL_SPEED = 750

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
  const times = await glide(page, { distance: SCROLL_PX, speed: SCROLL_SPEED })
  await page.close()
  const timing = frameTiming(deltas(times))
  cache.set(project, timing)
  return timing
}
