/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface ZoneSpan {
  start: number
  end: number
  center: number
}

/**
 * The part of the loop a zone covers, as fractions of the way round. Zones share the loop equally
 * and follow each other in order.
 * @param zone The zone number, counted from 1.
 * @param zoneCount How many zones the loop has.
 */
export default function zoneSpan(zone: number, zoneCount: number): ZoneSpan {
  const start = (zone - 1) / zoneCount
  const end = zone / zoneCount
  return { start, end, center: (start + end) / 2 }
}
