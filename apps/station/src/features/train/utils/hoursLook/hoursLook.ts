/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours, TrainStatus } from '@loconet-web-gateway/api'
import { formatLocalTime } from '@loconet-web-gateway/common'

export interface HoursLook {
  value: string
  detail: string
  open: boolean
}

function nowText(time: string | null, zone: string): string {
  if (!time) return 'Time not set'
  return `Now ${formatLocalTime(time)} ${zone}`.trim()
}

/**
 * The train's opening hours as a figure, such as `5 pm to 9 pm`, with the gateway's time and
 * whether it is open now.
 * @param hours The configured hours, or null before the settings load.
 * @param train The train's time and whether its hours are open.
 * @param zone A short label for the gateway's time zone, or an empty string.
 */
export default function hoursLook(
  hours: TrainHours | null,
  train: Pick<TrainStatus, 'time' | 'hours'>,
  zone: string
): HoursLook {
  const now = nowText(train.time, zone)
  const open = train.hours.scheduled && train.hours.open
  if (!hours?.enabled) return { value: 'Not set', detail: now, open: false }
  return {
    value: `${formatLocalTime(hours.open)} to ${formatLocalTime(hours.close)}`,
    detail: train.hours.scheduled
      ? `${now} · ${open ? 'open' : 'closed'}`
      : now,
    open,
  }
}
