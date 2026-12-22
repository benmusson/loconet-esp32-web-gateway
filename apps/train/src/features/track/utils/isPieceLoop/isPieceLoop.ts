/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

/**
 * Whether a loop is built from straight and curved pieces, edited piece by piece, rather than flex track edited by
 * its joints.
 * @param track The loop.
 */
export default function isPieceLoop(track: VillageTrack): boolean {
  return (
    track.segments.length > 0 &&
    track.segments.every(({ kind }) => kind === 'straight' || kind === 'curve')
  )
}
