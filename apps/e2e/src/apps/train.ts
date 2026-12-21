/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { AppSpec } from './types.ts'

const SETTINGS_TABS = ['timetable', 'track', 'hours', 'train', 'buttons']

/**
 * The Christmas Train app at `/`, with each settings tab measured as a view of its own. The home
 * page is known by its departure board, whose heading, unlike the ticket's, never changes.
 */
export const train: AppSpec = {
  name: 'train',
  path: '/',
  routes: ['home', 'season', 'settings'],
  views: ['home', 'season', ...SETTINGS_TABS.map((tab) => `settings/${tab}`)],
  content: '.app-main',
  heading: '.app-main :is(h1, .home:not([aria-busy]) .departure-board h2)',
  theme: { key: 'loconet-train-theme', unlike: 'light' },
  pinned: (_layout, route) => ({
    header: { selector: '.app-header', anchor: 'top' },
    ...(route === 'home'
      ? { actions: { selector: '.home-actions', anchor: 'bottom' as const } }
      : {}),
    ...(route === 'settings'
      ? {
          tabs: { selector: '.settings-tabs', anchor: 'top' as const },
          unsaved: { selector: '.unsaved-bar', anchor: 'bottom' as const },
        }
      : {}),
  }),
  link: async (page, route) =>
    route === 'home'
      ? page.locator('.app-brand')
      : page.locator(`.app-tools a[href="#/${route}"]`),
  otherApp: async (page) => page.locator('a[href="/station/"]:visible').first(),
  openTab: async (page, tab) => {
    await page.locator(`#settings-tab-${tab}`).click()
    await page
      .locator(`#settings-tab-${tab}[aria-selected="true"]`)
      .waitFor({ state: 'visible' })
  },
}
