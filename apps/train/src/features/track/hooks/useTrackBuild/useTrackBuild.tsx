/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'
import { useEffect, useRef, useState } from 'react'

import type { MapPoint } from '../../../village/utils/villagePlan'
import type { PalettePiece, PaletteSizes } from '../../components/BuildPalette'
import appendPiece, { laidPoints, nextPiece } from '../../utils/appendPiece'
import buildStart from '../../utils/buildStart'
import closeable from '../../utils/closeable'
import closeOpen from '../../utils/closeOpen'
import removeLast from '../../utils/removeLast'
import { curvePiece, straightPiece } from '../../utils/trackPieces'

/** A track being built piece by piece, and what builds it. */
export interface TrackBuild {
  building: VillageTrack | null
  sizes: PaletteSizes
  closing: boolean
  laid: MapPoint[]
  ghosts: { piece: PalettePiece; points: MapPoint[] }[]
  refused: number
  begin: () => void
  setSizes: (sizes: PaletteSizes) => void
  add: (piece: PalettePiece) => void
  removeLast: () => void
  close: () => void
  cancel: () => void
}

/** What a fresh palette adds: a 40-unit straight, or a curve of radius 55 turning 30°, so twelve make a circle. */
export const PALETTE_DEFAULTS: PaletteSizes = {
  length: 40,
  radius: 55,
  turn: 30,
}

const PIECES: PalettePiece[] = ['straight', 'left', 'right']

function pieceFor(piece: PalettePiece, sizes: PaletteSizes): TrackSegment {
  if (piece === 'straight') return straightPiece(sizes.length)
  return curvePiece(sizes.radius, piece === 'left' ? sizes.turn : -sizes.turn)
}

/**
 * Building a new track piece by piece from a level straight, kept here until it closes: each piece goes on at the
 * open end unless it would leave the ground or run over track already laid, the last can come off, and once the end
 * is back at the start the loop closes and is handed on to save. While building, the page holds it, so leaving asks
 * first and discarding drops it.
 * @param say Shows a short line about what just happened.
 * @param onHold Holds the page while a track is being built, with how to drop it, and lets go with null.
 * @param onClosed Takes the closed loop.
 */
export default function useTrackBuild(
  say: (text: string) => void,
  onHold: (discard: (() => void) | null) => void,
  onClosed: (track: VillageTrack) => void
): TrackBuild {
  const [building, setBuilding] = useState<VillageTrack | null>(null)
  const [sizes, setSizes] = useState(PALETTE_DEFAULTS)
  const [refused, setRefused] = useState(0)
  const holding = building !== null
  const hold = useRef(onHold)
  hold.current = onHold
  useEffect(() => {
    hold.current(holding ? () => setBuilding(null) : null)
    return () => hold.current(null)
  }, [holding])
  const refuse = (text: string) => {
    setRefused((count) => count + 1)
    say(text)
  }
  return {
    building,
    sizes,
    closing: building !== null && closeable(building),
    laid: building ? laidPoints(building) : [],
    ghosts: building
      ? PIECES.map((piece) => ({
          piece,
          points: nextPiece(building, pieceFor(piece, sizes)),
        }))
      : [],
    refused,
    begin: () => {
      setRefused(0)
      setBuilding(buildStart())
    },
    setSizes,
    add: (piece) => {
      if (!building) return
      const next = appendPiece(building, pieceFor(piece, sizes))
      if (next) setBuilding(next)
      else refuse('That piece would leave the snow or cross the track.')
    },
    removeLast: () => building && setBuilding(removeLast(building)),
    close: () => {
      const closed = building && closeOpen(building)
      if (!closed) {
        refuse('The ends don’t line up to close the loop.')
        return
      }
      setBuilding(null)
      onClosed(closed)
    },
    cancel: () => setBuilding(null),
  }
}
