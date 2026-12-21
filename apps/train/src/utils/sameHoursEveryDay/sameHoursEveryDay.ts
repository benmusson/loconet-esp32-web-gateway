/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours } from '@loconet-web-gateway/api'

/**
 * The hours with every day on and open at the same times: those of the first day that is on, or
 * of Monday when none is.
 * @param hours The opening hours.
 */
export default function sameHoursEveryDay(hours: TrainHours): TrainHours {
  const { open, close } = hours.days.find((day) => day.enabled) ?? hours.days[0]
  return {
    ...hours,
    days: hours.days.map(() => ({ enabled: true, open, close })),
  }
}
