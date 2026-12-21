/* SPDX-License-Identifier: GPL-3.0-or-later */
import loopGap from '../loopGap'
import type { PathPoint } from '../trainPath'

/**
 * Where a path has the train some time after it starts, between its points; the last point once
 * the path has run out.
 * @param path The path, its first point at 0 ms.
 * @param ms Time since the path started.
 */
export default function pathPoint(path: PathPoint[], ms: number): number {
  const next = path.findIndex((point) => point.ms >= ms)
  if (next < 0) return path[path.length - 1].fraction
  if (next === 0) return path[0].fraction
  const before = path[next - 1]
  const after = path[next]
  const share = (ms - before.ms) / (after.ms - before.ms)
  const fraction =
    before.fraction + loopGap(before.fraction, after.fraction) * share
  return ((fraction % 1) + 1) % 1
}
