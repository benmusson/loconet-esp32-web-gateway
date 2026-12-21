/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * An SVG transform that moves a drawing to a point on the map, turned by an angle in degrees when
 * one is given, to a tenth of a unit.
 * @param point Where the drawing's middle goes.
 * @param angle How far to turn it.
 */
export default function mapTransform(
  { x, y }: { x: number; y: number },
  angle?: number
): string {
  const move = `translate(${x.toFixed(1)} ${y.toFixed(1)})`
  return angle === undefined ? move : `${move} rotate(${angle.toFixed(1)})`
}
