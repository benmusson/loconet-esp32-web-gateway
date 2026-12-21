/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Page } from '@playwright/test'

/** A CSS animation or transition running on the page. */
export interface RunningAnimation {
  target: string
  name: string
  properties: string[]
  endless: boolean
  composited: boolean
}

/**
 * The animations running on the page, whether each repeats for ever, and whether the compositor can run each without the main
 * thread: only transform and opacity, and not on shapes inside an SVG, which WebKit and often
 * Chromium animate on the main thread.
 * @param page The page under test.
 */
export const runningAnimations = (page: Page): Promise<RunningAnimation[]> =>
  page.evaluate(() => {
    const cheap = ['transform', 'opacity', 'translate', 'rotate', 'scale']
    const skip = ['offset', 'easing', 'composite', 'computedOffset']
    return document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .map((animation) => {
        const effect = animation.effect as KeyframeEffect | null
        const element = effect?.target
        const pseudo = effect?.pseudoElement ?? ''
        const insideSvg =
          element instanceof SVGElement && element.localName !== 'svg'
        const target = element
          ? `${element.localName}${[...element.classList]
              .slice(0, 2)
              .map((name) => `.${name}`)
              .join('')}${pseudo}`
          : 'unknown'
        const properties = [
          ...new Set(
            (effect?.getKeyframes() ?? []).flatMap((frame) =>
              Object.keys(frame).filter((key) => !skip.includes(key))
            )
          ),
        ]
        return {
          target,
          endless: effect?.getTiming().iterations === Infinity,
          name:
            (animation as CSSAnimation).animationName ??
            (animation as CSSTransition).transitionProperty ??
            '',
          properties,
          composited:
            !insideSvg &&
            properties.every((property) => cheap.includes(property)),
        }
      })
  })
