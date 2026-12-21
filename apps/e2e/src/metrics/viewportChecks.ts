/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Page } from '@playwright/test'

type AnchoredWindow = Window & { __anchor?: Element | null }

/**
 * Pick the element in the middle of the viewport to watch.
 * @param page The page under test.
 */
export const pickAnchor = (page: Page) =>
  page.evaluate(() => {
    const anchored = window as AnchoredWindow
    anchored.__anchor = document.elementFromPoint(
      window.innerWidth / 2,
      window.innerHeight / 2
    )
  })

/** Where the watched element's top is, in the viewport and on the page. */
export interface AnchorPosition {
  viewport: number
  page: number
}

/**
 * Where the watched element's top is.
 * @param page The page under test.
 */
export const anchorTop = (page: Page): Promise<AnchorPosition | null> =>
  page.evaluate(() => {
    const anchor = (window as AnchoredWindow).__anchor
    if (!anchor) return null
    const { top } = anchor.getBoundingClientRect()
    return { viewport: top, page: top + window.scrollY }
  })

/**
 * How far the watched element moved in a way a person would see as a jump. Moving only on the
 * page is fine when the page scrolled to make up for it, and moving only in the viewport is fine
 * when a shorter page clamped the scroll; moving both ways is a jump.
 * @param before Where it was.
 * @param after Where it is.
 */
export const anchorShift = (before: AnchorPosition, after: AnchorPosition) =>
  Math.min(
    Math.abs(after.viewport - before.viewport),
    Math.abs(after.page - before.page)
  )

/**
 * The colour a rubber-band overscroll reveals above and below the page (the canvas, from the root
 * or body background) against the first solid colour behind the page's own top and bottom edges.
 * @param page The page under test.
 */
export const overscrollColors = (page: Page) =>
  page.evaluate(() => {
    const clear = (color: string) =>
      color === 'transparent' || color === 'rgba(0, 0, 0, 0)'
    const opaque = (color: string) =>
      !clear(color) && !color.includes('/') && !color.startsWith('rgba')
    const root = getComputedStyle(document.documentElement).backgroundColor
    const canvas = clear(root)
      ? getComputedStyle(document.body).backgroundColor
      : root
    const pageColorAt = (y: number) => {
      let element = document.elementFromPoint(window.innerWidth / 2, y)
      while (element) {
        const color = getComputedStyle(element).backgroundColor
        const image = getComputedStyle(element).backgroundImage
        if (opaque(color) && image === 'none') return color
        element = element.parentElement
      }
      return canvas
    }
    window.scrollTo(0, 0)
    const top = pageColorAt(1)
    window.scrollTo(0, document.documentElement.scrollHeight)
    const bottom = pageColorAt(window.innerHeight - 1)
    window.scrollTo(0, 0)
    return { canvas, top, bottom }
  })
