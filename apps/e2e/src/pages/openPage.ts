/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Page } from '@playwright/test'

import { type AppSpec, urlFor, viewParts } from '../apps/index.ts'

const SETTLE_MS = 1000

/**
 * Open a view of an app, with its tab if it has one, and wait until it has its data, its fonts
 * and a moment to settle.
 * @param page The browser page.
 * @param app The app.
 * @param view The view, as `route` or `route/tab`.
 */
export async function openPage(
  page: Page,
  app: AppSpec,
  view: string
): Promise<void> {
  await page.goto(urlFor(app, view))
  await page.locator(app.heading).first().waitFor({ state: 'visible' })
  const { tab } = viewParts(view)
  if (tab) await app.openTab?.(page, tab)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.waitForTimeout(SETTLE_MS)
}

/**
 * How far the page can scroll.
 * @param page The page under test.
 */
export const scrollRoom = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight
  )
