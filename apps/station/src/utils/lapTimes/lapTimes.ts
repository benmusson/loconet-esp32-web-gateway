import type { ZoneVisit } from '../zoneVisits'

export interface Lap {
  start: number
  duration: number
}

/**
 * The laps between one entry into the first zone and the next, oldest first.
 * @param visits Zone visits, oldest first.
 */
export default function lapTimes(visits: readonly ZoneVisit[]): Lap[] {
  const starts = visits
    .filter((visit) => visit.zone === 1)
    .map((visit) => visit.at)
  return starts.slice(1).map((end, index) => ({
    start: starts[index],
    duration: end - starts[index],
  }))
}
