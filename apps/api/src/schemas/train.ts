import { type Static, Type } from '@sinclair/typebox'

import { Milliseconds } from './common'
import { LocoAddress, ThrottleSpeed } from './throttle'

export const TRAIN_ZONE_LIMIT = 8
export const TRAIN_FUNCTION_LIMIT = 8

const ClockTime = Type.String({
  pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$',
  description: 'Local time as HH:MM.',
})

export const TrainZone = Type.Object(
  {
    name: Type.String({ minLength: 1, maxLength: 23 }),
    sensor: Type.Integer({
      minimum: 1,
      maximum: 2048,
      description: 'The OPC_INPUT_REP address of the zone’s block detector.',
    }),
    station: Type.Boolean({
      description: 'In attract mode the train slows, stops and waits here.',
    }),
    approach_speed: ThrottleSpeed,
    stop_delay_s: Type.Integer({
      minimum: 0,
      maximum: 600,
      description:
        'Seconds at approach speed between entering the zone and stopping.',
    }),
    dwell_s: Type.Integer({
      minimum: 0,
      maximum: 3600,
      description: 'Seconds stopped at the station.',
    }),
    timeout_s: Type.Integer({
      minimum: 5,
      maximum: 600,
      description:
        'Seconds the train may take to reach the next zone before it counts as stalled.',
    }),
  },
  { $id: 'TrainZone' }
)
export type TrainZone = Static<typeof TrainZone>

export const TrainFunction = Type.Object(
  {
    number: Type.Integer({ minimum: 0, maximum: 28 }),
    label: Type.String({ minLength: 1, maxLength: 15 }),
    momentary: Type.Boolean({
      description: 'On only while the button is held, like a horn.',
    }),
  },
  { $id: 'TrainFunction' }
)
export type TrainFunction = Static<typeof TrainFunction>

export const TrainSchedule = Type.Object(
  {
    enabled: Type.Boolean(),
    start: ClockTime,
    end: ClockTime,
    time_zone: Type.String({
      minLength: 1,
      maxLength: 47,
      description: 'A POSIX TZ string, such as CST6CDT,M3.2.0,M11.1.0.',
    }),
  },
  { $id: 'TrainSchedule' }
)
export type TrainSchedule = Static<typeof TrainSchedule>

export const TrainConfig = Type.Object(
  {
    address: LocoAddress,
    cruise_speed: ThrottleSpeed,
    speed_limit: ThrottleSpeed,
    lights_function: Type.Union(
      [Type.Integer({ minimum: 0, maximum: 28 }), Type.Null()],
      {
        description: 'Turned on when the show starts and off when it ends.',
      }
    ),
    zones: Type.Array(TrainZone, {
      minItems: 1,
      maxItems: TRAIN_ZONE_LIMIT,
      description: 'In the order the train passes them.',
    }),
    functions: Type.Array(TrainFunction, { maxItems: TRAIN_FUNCTION_LIMIT }),
    schedule: TrainSchedule,
    guest_mode: Type.Boolean({
      description: 'The Christmas Train app hides its settings.',
    }),
  },
  { $id: 'TrainConfig' }
)
export type TrainConfig = Static<typeof TrainConfig>

export const TrainSettings = Type.Object(
  {
    saved: Type.Boolean({
      description:
        'False until a configuration has been saved: the defaults are in use.',
    }),
    config: TrainConfig,
  },
  { $id: 'TrainSettings' }
)
export type TrainSettings = Static<typeof TrainSettings>

export const TrainState = Type.Union([
  Type.Literal('stopped'),
  Type.Literal('starting'),
  Type.Literal('locating'),
  Type.Literal('running'),
  Type.Literal('approaching'),
  Type.Literal('dwelling'),
  Type.Literal('stalled'),
])
export type TrainState = Static<typeof TrainState>

const ZoneNumber = Type.Integer({ minimum: 1, maximum: TRAIN_ZONE_LIMIT })

export const TrainProblem = Type.Union(
  [
    Type.Literal('stalled'),
    Type.Literal('not_found'),
    Type.Literal('power_off'),
    Type.Literal('no_control'),
    Type.Literal('taken_over'),
    Type.Literal('zone_skipped'),
    Type.Null(),
  ],
  {
    description:
      'Why the train stopped or what went wrong, for apps to word in their own way. power_off: track power went off while the train ran. zone_skipped is informational; the train keeps going.',
  }
)
export type TrainProblem = Static<typeof TrainProblem>

export const TrainZoneStats = Type.Object(
  {
    entered_ms: Type.Union([Milliseconds, Type.Null()], {
      description: 'When the train last entered this zone.',
    }),
    last_trip_ms: Type.Union([Milliseconds, Type.Null()], {
      description:
        'How long the train took to get here from the zone before, the last time it ran without stopping.',
    }),
    average_trip_ms: Type.Union([Milliseconds, Type.Null()], {
      description: 'A running average of trips to this zone.',
    }),
  },
  { $id: 'TrainZoneStats' }
)
export type TrainZoneStats = Static<typeof TrainZoneStats>

export const TrainStatus = Type.Object(
  {
    state: TrainState,
    mode: Type.Union([Type.Literal('attract'), Type.Literal('manual')], {
      description:
        'Attract mode drives the train from station to station; manual mode follows PATCH requests.',
    }),
    finishing: Type.Boolean({
      description:
        'Heading to the next station to park there and end attract mode.',
    }),
    zone: Type.Union([ZoneNumber, Type.Null()], {
      description: 'The last zone the train entered.',
    }),
    next_zone: Type.Union([ZoneNumber, Type.Null()]),
    speed: ThrottleSpeed,
    departs_in_ms: Type.Union([Milliseconds, Type.Null()], {
      description:
        'While waiting at a station: milliseconds until the train leaves.',
    }),
    functions: Type.Array(Type.Boolean(), {
      minItems: 29,
      maxItems: 29,
      description: 'F0 to F28.',
    }),
    laps: Type.Integer({
      minimum: 0,
      description: 'Times the train has entered the first zone since start-up.',
    }),
    last_lap_ms: Type.Union([Milliseconds, Type.Null()], {
      description:
        'The last full lap, from entering the first zone to entering it again. Null until a lap completes without a stop.',
    }),
    best_lap_ms: Type.Union([Milliseconds, Type.Null()]),
    average_lap_ms: Type.Union([Milliseconds, Type.Null()]),
    problem: TrainProblem,
    zones: Type.Array(TrainZoneStats, {
      maxItems: TRAIN_ZONE_LIMIT,
      description:
        'One entry per configured zone, in order. Kept by the gateway since it started.',
    }),
    running_ms: Milliseconds,
    message: Type.Union([Type.String(), Type.Null()], {
      description: 'Why the train stopped or what it is doing, in plain words.',
    }),
    show: Type.Object({
      scheduled: Type.Boolean({
        description: 'The schedule is enabled and the gateway knows the time.',
      }),
      active: Type.Boolean({
        description: 'The current time is inside the show window.',
      }),
    }),
    time: Type.Union([ClockTime, Type.Null()], {
      description: 'The gateway’s local time, once set from the network.',
    }),
  },
  { $id: 'TrainStatus' }
)
export type TrainStatus = Static<typeof TrainStatus>

export const TrainDrive = Type.Object(
  {
    speed: Type.Optional(ThrottleSpeed),
    functions: Type.Optional(
      Type.Record(
        Type.String({ pattern: '^([0-9]|1[0-9]|2[0-8])$' }),
        Type.Boolean(),
        {
          description: 'Function number (0 to 28) to its new state.',
        }
      )
    ),
  },
  { $id: 'TrainDrive' }
)
export type TrainDrive = Static<typeof TrainDrive>
