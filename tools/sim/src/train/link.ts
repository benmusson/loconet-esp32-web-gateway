/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainLink } from './core/index.ts'

const ACQUIRE_MS = 600

/** The gateway's throttle for the train: none, being acquired or held. */
export interface Link {
  state: 'none' | 'acquiring' | 'held'
  readyAt: number
}

/**
 * Start acquiring the loco, unless the gateway already holds it.
 * @param link The throttle.
 * @param now The gateway's clock.
 */
export function acquireLink(link: Link, now: number): void {
  if (link.state === 'held') return
  link.state = 'acquiring'
  link.readyAt = now + ACQUIRE_MS
}

/**
 * Finish acquiring once the command station has answered.
 * @param link The throttle.
 * @param now The gateway's clock.
 * @returns Whether the gateway has just taken hold of the loco.
 */
export function updateLink(link: Link, now: number): boolean {
  if (link.state !== 'acquiring' || now < link.readyAt) return false
  link.state = 'held'
  return true
}

/**
 * The throttle as the train sees it.
 * @param link The throttle.
 * @param powerOff Whether track power is off.
 */
export const linkView = (link: Link, powerOff: boolean): TrainLink => ({
  held: link.state === 'held',
  acquiring: link.state === 'acquiring',
  failed: false,
  power_off: powerOff,
})
