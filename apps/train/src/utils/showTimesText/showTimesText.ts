import type { TrainSchedule } from '@loconet-gateway/api'

/**
 * The daily show times in words, such as `Daily show 17:00 to 21:00`.
 * @param schedule The show schedule.
 */
export default function showTimesText(schedule: TrainSchedule): string {
  return schedule.enabled
    ? `Daily show ${schedule.start} to ${schedule.end}`
    : 'No daily show'
}
