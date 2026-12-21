/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainSchedule } from '@loconet-web-gateway/api'

/**
 * The schedule with every day enabled and at the same times: those of the first enabled day, or
 * of Monday when none is.
 * @param schedule The schedule.
 */
export default function sameTimesEveryDay(
  schedule: TrainSchedule
): TrainSchedule {
  const { start, stop } =
    schedule.days.find((day) => day.enabled) ?? schedule.days[0]
  return {
    ...schedule,
    days: schedule.days.map(() => ({ enabled: true, start, stop })),
  }
}
