/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MapBox, overlaps } from '../mapBox'

/** The most the station boards grow while the whole village shows small. */
export const MOST_SIGN_BOOST = 2.4

/** How small a board shrinks when another stands right beside it. */
const LEAST_SIGN_SCALE = 0.5

const HALVINGS = 16

/** A station board on the map: its box and the point it grows from, as fractions of its width and height. */
export interface Board {
  box: MapBox
  grow: { x: number; y: number }
}

/**
 * The point a board grows from, as fractions of its width and height, from a CSS transform origin such as `50% 0%`.
 * @param origin The origin.
 */
export function growPoint(origin: string): { x: number; y: number } {
  const [x, y] = origin.split(' ').map((part) => Number.parseFloat(part) / 100)
  return { x, y }
}

/**
 * A board's box once grown to a scale from the point it grows from.
 * @param board The board.
 * @param scale How much larger than usual it is drawn.
 */
export function grownBoard({ box, grow }: Board, scale: number): MapBox {
  const fixed = {
    x: box.x - box.halfWidth + grow.x * box.halfWidth * 2,
    y: box.y - box.halfHeight + grow.y * box.halfHeight * 2,
  }
  return {
    x: fixed.x + (box.x - fixed.x) * scale,
    y: fixed.y + (box.y - fixed.y) * scale,
    halfWidth: box.halfWidth * scale,
    halfHeight: box.halfHeight * scale,
  }
}

const clash = (a: Board, b: Board, scale: number) =>
  overlaps(grownBoard(a, scale), grownBoard(b, scale))

function pairRoom(a: Board, b: Board): number {
  if (!clash(a, b, MOST_SIGN_BOOST)) return MOST_SIGN_BOOST
  let fits = clash(a, b, 1) ? LEAST_SIGN_SCALE : 1
  let clashes = clash(a, b, 1) ? 1 : MOST_SIGN_BOOST
  for (let halving = 0; halving < HALVINGS; halving++) {
    const scale = (fits + clashes) / 2
    if (clash(a, b, scale)) clashes = scale
    else fits = scale
  }
  return fits
}

/**
 * How large each station board may grow without landing on another: up to MOST_SIGN_BOOST, less for boards that
 * stand close together, and smaller than usual where two already touch, so each stays by its own station.
 * @param boards The station boards.
 * @returns The largest scale for each board, in the same order.
 */
export default function signRoom(boards: readonly Board[]): number[] {
  return boards.map((board, index) =>
    boards.reduce(
      (room, other, at) =>
        at === index ? room : Math.min(room, pairRoom(board, other)),
      MOST_SIGN_BOOST
    )
  )
}
