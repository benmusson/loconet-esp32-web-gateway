import type { TrainSchedule } from '@loconet-gateway/api'

import formatShowTime from '../formatShowTime'

/**
 * When the next show starts, such as `Show starts at 5 pm` or `Show starts tomorrow at 5 pm`.
 * @param schedule The show schedule.
 * @param time The gateway's local time as HH:MM, or null when unknown.
 * @param locale A BCP 47 locale for the time; the browser's when left out.
 */
export default function showStartText(
  schedule: TrainSchedule,
  time: string | null,
  locale?: string
): string {
  const start = formatShowTime(schedule.start, locale)
  const later = time !== null && time >= schedule.end
  return later ? `Show starts tomorrow at ${start}` : `Show starts at ${start}`
}
