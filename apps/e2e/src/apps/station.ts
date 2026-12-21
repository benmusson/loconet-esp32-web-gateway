/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Page } from '@playwright/test'

import type { AppSpec, Pinned } from './types.ts'

const openMore = async (page: Page) => {
  await page.locator('.phone-nav button[aria-haspopup]').click()
  await page.waitForTimeout(400)
}

const BOTTOM_BAR_ROUTES = ['overview', 'throttles', 'train', 'monitor']

const ROUTES = [
  'overview',
  'throttles',
  'train',
  'layout',
  'monitor',
  'system',
  'api',
]

/** The Command Station app at `/station/`. */
export const station: AppSpec = {
  name: 'station',
  path: '/station/',
  routes: ROUTES,
  views: ROUTES,
  content: '.app-main',
  heading: '.app-main .page :is(h1, h2)',
  theme: { key: 'loconet-station-theme', unlike: 'christmas' },
  pinned: (layout): Record<string, Pinned> =>
    layout === 'phone'
      ? {
          header: { selector: '.app-header', anchor: 'top' },
          dock: { selector: '.app-dock', anchor: 'bottom' },
        }
      : { sidebar: { selector: '.app-sidebar', anchor: 'top' } },
  link: async (page, route, layout) => {
    const href = `a[href="#/${route}"]`
    if (layout === 'desktop') return page.locator(`.side-nav ${href}`)
    if (BOTTOM_BAR_ROUTES.includes(route)) {
      return page.locator(`.phone-nav ${href}`)
    }
    await openMore(page)
    return page.locator(`.more-sheet-links ${href}`)
  },
  otherApp: async (page, layout) => {
    if (layout === 'desktop') return page.locator('.app-sidebar-link')
    await openMore(page)
    return page.locator('.more-sheet-links a[href="/"]')
  },
}
