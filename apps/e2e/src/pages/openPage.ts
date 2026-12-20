import type { Page } from '@playwright/test'

import { type AppSpec, urlFor } from '../apps/index.ts'

const SETTLE_MS = 1000

/**
 * Open a page of an app and wait until it has its data, its fonts and a moment to settle.
 * @param page The browser page.
 * @param app The app.
 * @param route The page's route.
 */
export async function openPage(
  page: Page,
  app: AppSpec,
  route: string
): Promise<void> {
  await page.goto(urlFor(app, route))
  await page.locator(app.heading).first().waitFor({ state: 'visible' })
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
