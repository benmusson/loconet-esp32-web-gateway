import type { ZoneVisit } from '../zoneVisits'

export interface ZoneStat {
  zone: number
  visits: number
  lastAt: number | null
  lastGap: number | null
  averageGap: number | null
}

/**
 * For each zone, how often the train entered it, when it last did, and how long it took to get
 * there from the zone before: the last time and the average.
 * @param visits Zone visits, oldest first.
 * @param zoneCount How many zones there are.
 */
export default function zoneStats(
  visits: readonly ZoneVisit[],
  zoneCount: number
): ZoneStat[] {
  return Array.from({ length: zoneCount }, (_, index) => {
    const zone = index + 1
    const own = visits.filter((visit) => visit.zone === zone)
    const gaps = own
      .map((visit) => visit.gap)
      .filter((gap): gap is number => gap !== null)
    const last = own.at(-1)
    return {
      zone,
      visits: own.length,
      lastAt: last?.at ?? null,
      lastGap: last?.gap ?? null,
      averageGap:
        gaps.length > 0
          ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
          : null,
    }
  })
}
