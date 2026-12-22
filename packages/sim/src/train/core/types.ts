/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Direction,
  TrainConfig,
  TrainPace,
} from '@loconet-web-gateway/api'

/** What the train is doing, as the firmware's TrainState. */
export type TrainState =
  | 'stopped'
  | 'starting'
  | 'locating'
  | 'running'
  | 'arriving'
  | 'boarding'
  | 'stalled'

/** Why the train stopped or what went wrong, as the firmware's TrainMessage. */
export type TrainMessage =
  | 'stalled'
  | 'not_found'
  | 'zone_skipped'
  | 'no_control'
  | 'taken_over'
  | 'power_off'
  | null

/** One timetable trip between stations. */
export interface TrainTrip {
  from: number | null
  to: number
  direction: Direction
  pace: TrainPace
  laps: number
  dwell_s: number
}

/** What the gateway has seen of one zone since it started. */
export interface ZoneStats {
  entered_ms: number | null
  last_ms: number | null
  average_ms: number | null
}

/** What the gateway's throttle for the train is doing. */
export interface TrainLink {
  held: boolean
  acquiring: boolean
  failed: boolean
  power_off: boolean
}

/** The speed, direction and functions last sent to the loco. */
export interface TrainDriveOutput {
  speed: number
  direction: Direction
  functions: number
}

/** What the gateway should do after a call. */
export interface TrainOutput {
  acquire: boolean
  drive: TrainDriveOutput | null
  changed: boolean
}

/** A drive request: functions maps a function number to its new state. */
export interface TrainDriveRequest {
  speed?: number
  direction?: Direction
  functions?: Record<string, boolean>
}

/** The firmware's Train: settings, state, plan and statistics. Functions are a bit mask of F0 to F28. */
export interface Train {
  config: TrainConfig
  state: TrainState
  mode: 'manual' | 'timetable'
  direction: Direction
  zone: number | null
  speed: number
  functions: number
  deadline_ms: number
  plan: TrainTrip[]
  trips: number
  random: number
  zone_stats: ZoneStats[]
  crossing_valid: boolean
  running_ms: number
  message: TrainMessage
  message_zone: number | null
  acquire_requested: boolean
  was_held: boolean
  sent: TrainDriveOutput | null
  last_tick_ms: number
  schedule_known: boolean
  schedule_active: boolean
  finishing: boolean
  finish_lights_off: boolean
  minute: number | null
  learning: boolean
}
