/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsEffect } from '@loconet-web-gateway/api'

const SOLID = 0
const BLINK_FALLBACK = 1
const UNUSED = new Set(['RSVD', '-'])

/**
 * The board's number for an effect, by its place in the board's list, or Solid when it hasn't one.
 * @param effects The names from `/json/eff`.
 * @param name The effect's name.
 */
export function effectId(effects: readonly string[], name: string): number {
  const id = effects.indexOf(name)
  return id < 0 ? SOLID : id
}

/**
 * The effect a found house flashes with.
 * @param effects The names from `/json/eff`.
 */
export function blinkId(effects: readonly string[]): number {
  const id = effects.indexOf('Blink')
  return id < 0 ? BLINK_FALLBACK : id
}

/**
 * The effects to offer, leaving out the board's reserved and removed places.
 * @param effects The names from `/json/eff`.
 */
export const effectList = (effects: readonly string[]): LightsEffect[] =>
  effects.flatMap((name, id) => (UNUSED.has(name) ? [] : [{ id, name }]))
