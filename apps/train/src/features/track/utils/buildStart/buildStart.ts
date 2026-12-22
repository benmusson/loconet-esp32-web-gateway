/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

import { STRAIGHT_UNIT, straightPiece } from '../trackPieces'

/** Where a track built piece by piece begins: low on the snow, left of the middle, running level to the right. */
export const BUILD_START = { x: 300, y: 290, heading: 0 }

const FIRST_STRAIGHT = STRAIGHT_UNIT

/** A new open track to build on: one straight running level from BUILD_START. */
export default function buildStart(): VillageTrack {
  return {
    start: BUILD_START,
    segments: [straightPiece(FIRST_STRAIGHT)],
    zones: [],
  }
}
