/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../trackPoint'

export interface ZoneSpan {
  start: number
  end: number
  center: number
}

export interface ZoneStop {
  station: boolean
}

const MOST_UNEVEN = 4

function anchoredFraction(
  place: number,
  count: number,
  [first, second]: number[],
  [firstSite, secondSite]: [number, number]
): number {
  const between = secondSite - firstSite
  const inside = between / (second - first)
  const outside = (1 - between) / (count - (second - first))
  const uneven = Math.max(inside, outside) / Math.min(inside, outside)
  if (uneven > MOST_UNEVEN) return firstSite + (place - first) / count
  if (place >= first && place <= second) {
    return firstSite + (place - first) * inside
  }
  const past = (place - second + count) % count
  return secondSite + past * outside
}

function loopFraction(
  place: number,
  zones: readonly ZoneStop[],
  geometry: TrackGeometry
): number {
  const count = zones.length
  const centers = zones.flatMap((zone, index) =>
    zone.station ? [index + 0.5] : []
  )
  const sites = geometry.stations
  if (centers.length >= 2) {
    return anchoredFraction(place, count, centers.slice(0, 2), sites)
  }
  const anchor = centers[0] ?? Math.min(1.5, count / 2)
  return sites[0] + (place - anchor) / count
}

const wrap = (fraction: number) => ((fraction % 1) + 1) % 1

/**
 * The part of the loop a zone covers, as fractions of the way round. Zones follow each other in
 * order and the first two stations sit where the real layout has its stations: the zones between
 * them share that stretch, the rest share the rest of the loop. Zones share the loop evenly when
 * that would make some far longer than others, or when there are fewer than two stations.
 * @param zone The zone number, counted from 1.
 * @param zones Every zone, in order, with whether it is a station.
 * @param geometry The track's shape.
 * @returns The span; `end` is past `start`, and may be past 1 where a zone crosses the loop's start.
 */
export default function zoneSpan(
  zone: number,
  zones: readonly ZoneStop[],
  geometry: TrackGeometry
): ZoneSpan {
  const start = wrap(loopFraction(zone - 1, zones, geometry))
  const width = wrap(loopFraction(zone, zones, geometry) - start) || 1
  const center = wrap(loopFraction(zone - 0.5, zones, geometry))
  return { start, end: start + width, center }
}
