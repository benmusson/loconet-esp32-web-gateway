/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Transition } from 'motion/react'

/** Every duration the apps animate with, in milliseconds. CSS reads them as `--ui-duration-<name>`. */
export const DURATION = {
  press: 120,
  quick: 220,
  page: 350,
  sheet: 400,
  slow: 600,
  pulse: 500,
  camera: 900,
  glow: 900,
  arrival: 800,
  dusk: 1600,
  shimmer: 2400,
} as const

/** Every easing curve the apps animate with. CSS reads them as `--ui-ease-<name>`, the standard one as `--ui-ease`. */
export const EASE = {
  standard: [0.4, 0, 0.2, 1],
  out: [0.2, 0.8, 0.2, 1],
  page: [0.2, 0, 0, 1],
} as const

export type DurationName = keyof typeof DURATION
export type EaseName = keyof typeof EASE

/**
 * A duration in seconds, as Motion takes it.
 * @param name The duration's name.
 */
export const seconds = (name: DurationName) => DURATION[name] / 1000

/**
 * An easing curve as CSS and the Web Animations API write it.
 * @param name The curve's name.
 */
export const easing = (name: EaseName) =>
  `cubic-bezier(${EASE[name].join(', ')})`

/** How pages push in and sheets rise: springs without bounce that settle in the page and sheet durations. */
export const PAGE_SPRING: Transition = {
  type: 'spring',
  bounce: 0,
  visualDuration: seconds('page'),
}
export const SHEET_SPRING: Transition = {
  type: 'spring',
  bounce: 0,
  visualDuration: seconds('sheet'),
}

/**
 * Write the durations and curves as CSS custom properties on an element, the document's root unless given, so
 * stylesheets and scripts time their motion alike. Call once before the first render.
 * @param root The element to write them on.
 */
export function applyMotionTokens(
  root: HTMLElement = document.documentElement
): void {
  for (const [name, ms] of Object.entries(DURATION)) {
    root.style.setProperty(`--ui-duration-${name}`, `${ms}ms`)
  }
  for (const name of Object.keys(EASE) as EaseName[]) {
    const property = name === 'standard' ? '--ui-ease' : `--ui-ease-${name}`
    root.style.setProperty(property, easing(name))
  }
}
