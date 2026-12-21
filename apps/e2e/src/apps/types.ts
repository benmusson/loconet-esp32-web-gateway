/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Locator, Page } from '@playwright/test'

import type { Anchor } from '../metrics/fixedElements.ts'

/** The phone or desktop arrangement of an app, by viewport width. */
export type Layout = 'phone' | 'desktop'

/** A fixed or sticky element that must hold still while the page scrolls. */
export interface Pinned {
  selector: string
  anchor: Anchor
}

/** One of the two apps as the tests see it. */
export interface AppSpec {
  name: 'train' | 'station'
  path: string
  routes: string[]
  views: string[]
  content: string
  heading: string
  theme: { key: string; unlike: string }
  pinned: (layout: Layout, route: string) => Record<string, Pinned>
  link: (page: Page, route: string, layout: Layout) => Promise<Locator>
  otherApp: (page: Page, layout: Layout) => Promise<Locator>
  openTab?: (page: Page, tab: string) => Promise<void>
}
