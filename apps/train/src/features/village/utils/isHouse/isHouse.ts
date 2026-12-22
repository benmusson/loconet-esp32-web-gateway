/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SpriteKind } from '../sceneryPlan'

const HOUSES: ReadonlySet<SpriteKind> = new Set(['shop', 'timbered', 'terrace'])

/**
 * Whether a sprite of the plan is a house, which the village layout keeps as a building of its own.
 * @param kind The sprite's kind.
 */
export default function isHouse(kind: SpriteKind): boolean {
  return HOUSES.has(kind)
}
