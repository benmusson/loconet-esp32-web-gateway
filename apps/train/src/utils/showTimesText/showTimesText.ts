import type { TrainSchedule } from '@loconet-gateway/api'

import formatShowTime from '../formatShowTime'

/**
 * The daily show times in words, such as `Daily show 5 pm to 9 pm`.
 * @param schedule The show schedule.
 * @param locale A BCP 47 locale for the times; the browser's when left out.
 */
export default function showTimesText(
  schedule: TrainSchedule,
  locale?: string
): string {
  if (!schedule.enabled) return 'No daily show'
  const start = formatShowTime(schedule.start, locale)
  const end = formatShowTime(schedule.end, locale)
  return `Daily show ${start} to ${end}`
}
