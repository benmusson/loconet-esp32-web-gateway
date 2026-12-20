import type { TrainSchedule } from '@loconet-gateway/api'

/**
 * When the next show starts, such as `Show starts at 17:00` or `Show starts tomorrow at 17:00`.
 * @param schedule The show schedule.
 * @param time The gateway's local time as HH:MM, or null when unknown.
 */
export default function showStartText(
  schedule: TrainSchedule,
  time: string | null
): string {
  const later = time !== null && time >= schedule.end
  return later
    ? `Show starts tomorrow at ${schedule.start}`
    : `Show starts at ${schedule.start}`
}
