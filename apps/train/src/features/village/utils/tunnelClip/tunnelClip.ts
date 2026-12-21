/* SPDX-License-Identifier: GPL-3.0-or-later */
import trackPoint, { type TrackGeometry } from '../trackPoint'
import tunnelStretch from '../tunnelStretch'

const HALF_WIDTH = 22
const STEPS = 12

function outline(center: number, geometry: TrackGeometry): string {
  const { from, to } = tunnelStretch(center, geometry)
  const points = Array.from({ length: STEPS + 1 }, (_, step) =>
    trackPoint(from + ((to - from) * step) / STEPS, geometry)
  )
  const side = (sign: number) =>
    points.map(({ x, y, angle }) => {
      const normal = ((angle + 90) * Math.PI) / 180
      return `${(x + sign * HALF_WIDTH * Math.cos(normal)).toFixed(1)} ${(y + sign * HALF_WIDTH * Math.sin(normal)).toFixed(1)}`
    })
  return `M${[...side(1), ...side(-1).reverse()].join('L')}Z`
}

/**
 * A CSS clip path for the train that cuts out each tunnel, so the train goes in one end and comes
 * out the other: the whole map, less a band along the track through each tunnel.
 * @param centers The middle of each tunnel's zone, as fractions of the loop.
 * @param geometry The track's shape.
 * @returns The clip path, or undefined when there are no tunnels.
 */
export default function tunnelClip(
  centers: number[],
  geometry: TrackGeometry
): string | undefined {
  if (centers.length === 0) return undefined
  const { width, height } = geometry
  const map = `M0 0H${width}V${height}H0Z`
  const holes = centers.map((center) => outline(center, geometry)).join('')
  return `path(evenodd, '${map}${holes}')`
}
