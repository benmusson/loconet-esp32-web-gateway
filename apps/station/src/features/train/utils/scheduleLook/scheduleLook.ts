/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainSchedule, TrainStatus } from '@loconet-web-gateway/api'
import { formatLocalTime, scheduleSummary } from '@loconet-web-gateway/common'

import scheduleState from '../scheduleState'

export interface ScheduleLook {
  value: string
  detail: string
  active: boolean
}

function nowText(time: string | null, zone: string): string {
  if (!time) return 'Time not set'
  return `Now ${formatLocalTime(time)} ${zone}`.trim()
}

/**
 * The train's schedule as a figure, such as `5:00 pm to 9:00 pm every day`, with the gateway's
 * time and when the schedule next starts or stops the train.
 * @param schedule The configured schedule, or null before the settings load.
 * @param train The train's time and where its schedule stands.
 * @param zone A short label for the gateway's time zone, or an empty string.
 */
export default function scheduleLook(
  schedule: TrainSchedule | null,
  train: Pick<TrainStatus, 'time' | 'schedule'>,
  zone: string
): ScheduleLook {
  const now = nowText(train.time, zone)
  const active = train.schedule.enabled && train.schedule.active
  if (!schedule?.enabled) {
    return { value: 'Schedule off', detail: now, active: false }
  }
  return {
    value: scheduleSummary(schedule),
    detail: train.schedule.enabled
      ? `${now} · ${scheduleState(train.schedule)}`
      : now,
    active,
  }
}
