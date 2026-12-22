/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import withDefault from '../utils/withDefault'
import { ClockTime, Direction, Milliseconds } from './common'
import { FunctionChanges, LocoAddress, ThrottleSpeed } from './throttle'

export const TRAIN_ZONE_LIMIT = 16
export const TRAIN_FUNCTION_LIMIT = 8
export const TRAIN_TIMETABLE_LENGTH = 4
export const TRAIN_EXTRA_LAPS_LIMIT = 3
export const TRAIN_LEARN_LIMIT = 32

export const TRAIN_MESSAGE_LENGTH = 95
export const TRAIN_DAYS = 7

const percent = (description: string, value: number) =>
  Type.Integer({ minimum: 0, maximum: 100, description, default: value })

const defaultZones = [2, 4].map((sensor, index) => ({
  name: `Station ${index + 1}`,
  sensor,
  station: true,
  approach_speed: 20,
  stop_delay_s: 3,
  timeout_s: 30,
}))

export const TrainZone = Type.Object(
  {
    name: Type.String({ minLength: 1, maxLength: 23 }),
    sensor: Type.Integer({
      minimum: 1,
      maximum: 2048,
      description: 'The OPC_INPUT_REP address of the zone’s block detector.',
    }),
    station: Type.Boolean({
      default: false,
      description:
        'Timetable trips run between stations. The train slows in the zone before a station, whichever way it is heading, and stops in it.',
    }),
    approach_speed: withDefault(ThrottleSpeed, 20),
    stop_delay_s: Type.Integer({
      minimum: 0,
      maximum: 600,
      default: 3,
      description:
        'Seconds at approach speed between entering the station and stopping.',
    }),
    timeout_s: Type.Integer({
      minimum: 5,
      maximum: 600,
      default: 30,
      description:
        'Seconds the train may take to cross the zone at regular speed before it counts as stalled. Scaled up for slower speeds.',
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
      default: false,
      description: 'On only while the button is held, like a horn.',
    }),
    lights: Type.Boolean({
      default: false,
      description:
        'The lights: turned on when the timetable starts and off when it finishes. One function at most, and not a momentary one.',
    }),
  },
  { $id: 'TrainFunction' }
)
export type TrainFunction = Static<typeof TrainFunction>

export const TrainLoco = Type.Object(
  {
    address: withDefault(LocoAddress, 2),
    speed_limit: withDefault(ThrottleSpeed, 80),
    functions: Type.Array(TrainFunction, {
      maxItems: TRAIN_FUNCTION_LIMIT,
      default: [{ number: 0, label: 'Lights', momentary: false, lights: true }],
      description: 'Each with its own number.',
    }),
  },
  {
    $id: 'TrainLoco',
    description: 'The loco that runs as the train, and its function buttons.',
  }
)
export type TrainLoco = Static<typeof TrainLoco>

const timetableSpeed = (value: number) =>
  Type.Integer({ minimum: 1, maximum: 126, default: value })

export const TrainTimetable = Type.Object(
  {
    regular_speed: timetableSpeed(40),
    leisurely_speed: timetableSpeed(25),
    express_speed: timetableSpeed(60),
    dwell_min_s: Type.Integer({
      minimum: 0,
      maximum: 3600,
      default: 15,
      description: 'The shortest wait at a station.',
    }),
    dwell_max_s: Type.Integer({
      minimum: 0,
      maximum: 3600,
      default: 45,
      description: 'The longest wait at a station. At least dwell_min_s.',
    }),
    reverse_percent: percent(
      'Chance the train changes direction at a station.',
      30
    ),
    extra_laps_percent: percent(
      'Chance the train runs extra laps, passing its destination, before it arrives.',
      25
    ),
    extra_laps_max: Type.Integer({
      minimum: 1,
      maximum: TRAIN_EXTRA_LAPS_LIMIT,
      default: 2,
    }),
    pace_percent: percent(
      'Chance a trip runs at leisurely or express speed instead of regular.',
      50
    ),
  },
  { $id: 'TrainTimetable' }
)
export type TrainTimetable = Static<typeof TrainTimetable>

export const Weekday = Type.Union(
  [
    Type.Literal('monday'),
    Type.Literal('tuesday'),
    Type.Literal('wednesday'),
    Type.Literal('thursday'),
    Type.Literal('friday'),
    Type.Literal('saturday'),
    Type.Literal('sunday'),
  ],
  { $id: 'Weekday' }
)
export type Weekday = Static<typeof Weekday>

export const TrainDay = Type.Object(
  {
    enabled: Type.Boolean({ default: true }),
    start: withDefault(ClockTime, '17:00'),
    stop: withDefault(ClockTime, '21:00'),
  },
  {
    $id: 'TrainDay',
    description:
      'One day’s schedule. A stop time at or before the start time is after midnight, in the next day’s early hours.',
  }
)
export type TrainDay = Static<typeof TrainDay>

const defaultDay: TrainDay = { enabled: true, start: '17:00', stop: '21:00' }

export const TrainSchedule = Type.Object(
  {
    enabled: Type.Boolean({
      default: false,
      description:
        'Start and stop the timetable at the times of each enabled day.',
    }),
    days: Type.Array(TrainDay, {
      minItems: TRAIN_DAYS,
      maxItems: TRAIN_DAYS,
      default: Array.from({ length: TRAIN_DAYS }, () => defaultDay),
      description: 'Monday to Sunday.',
    }),
    time_zone: Type.String({
      minLength: 1,
      maxLength: 47,
      default: 'UTC0',
      description: 'A POSIX TZ string, such as CST6CDT,M3.2.0,M11.1.0.',
    }),
  },
  {
    $id: 'TrainSchedule',
    description:
      'On each enabled day, the timetable starts at the start time and finishes at the next station at the stop time.',
  }
)
export type TrainSchedule = Static<typeof TrainSchedule>

export const TrainConfig = Type.Object(
  {
    train: TrainLoco,
    zones: Type.Array(TrainZone, {
      minItems: 1,
      maxItems: TRAIN_ZONE_LIMIT,
      default: defaultZones,
      description:
        'In the order the train passes them running forward. Running in reverse passes them the other way.',
    }),
    timetable: TrainTimetable,
    schedule: TrainSchedule,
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

export const TrainState = Type.Union(
  [
    Type.Literal('stopped'),
    Type.Literal('starting'),
    Type.Literal('locating'),
    Type.Literal('running'),
    Type.Literal('arriving'),
    Type.Literal('boarding'),
    Type.Literal('stalled'),
  ],
  {
    description:
      'arriving: slowing in the zone before a station or stopping in it. boarding: stopped at a station until the next departure.',
  }
)
export type TrainState = Static<typeof TrainState>

export const TrainPace = Type.Union(
  [Type.Literal('leisurely'), Type.Literal('regular'), Type.Literal('express')],
  { $id: 'TrainPace' }
)
export type TrainPace = Static<typeof TrainPace>

const ZoneNumber = Type.Integer({ minimum: 1, maximum: TRAIN_ZONE_LIMIT })

export const TrainTrip = Type.Object(
  {
    from: Type.Union([ZoneNumber, Type.Null()], {
      description:
        'The station the trip leaves from. Null for a first trip that starts between stations.',
    }),
    to: ZoneNumber,
    direction: Direction,
    pace: TrainPace,
    laps: Type.Integer({
      minimum: 0,
      maximum: TRAIN_EXTRA_LAPS_LIMIT,
      description:
        'Extra laps before arriving. Counts down as the train passes its destination.',
    }),
    departs_in_ms: Type.Union([Milliseconds, Type.Null()], {
      description: 'Null once the train has left.',
    }),
    arrives_in_ms: Type.Union([Milliseconds, Type.Null()], {
      description:
        'An estimate from the zone times. Null until the gateway has timed the zones on the way.',
    }),
  },
  { $id: 'TrainTrip' }
)
export type TrainTrip = Static<typeof TrainTrip>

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
    last_ms: Type.Union([Milliseconds, Type.Null()], {
      description:
        'The last time the train crossed this zone without stopping, scaled to regular speed.',
    }),
    average_ms: Type.Union([Milliseconds, Type.Null()], {
      description: 'A running average of crossings, scaled to regular speed.',
    }),
  },
  { $id: 'TrainZoneStats' }
)
export type TrainZoneStats = Static<typeof TrainZoneStats>

export const TrainStart = Type.Object(
  { day: Weekday, time: ClockTime },
  { $id: 'TrainStart' }
)
export type TrainStart = Static<typeof TrainStart>

export const TrainStatus = Type.Object(
  {
    state: TrainState,
    mode: Type.Union([Type.Literal('timetable'), Type.Literal('manual')], {
      description:
        'The timetable runs trips between stations; manual mode follows PATCH requests.',
    }),
    finishing: Type.Boolean({
      description:
        'Heading to the next station to stop there and end the timetable.',
    }),
    direction: Direction,
    zone: Type.Union([ZoneNumber, Type.Null()], {
      description: 'The last zone the train entered.',
    }),
    next_zone: Type.Union([ZoneNumber, Type.Null()], {
      description: 'The zone the train reaches next in its direction.',
    }),
    speed: ThrottleSpeed,
    functions: Type.Array(Type.Boolean(), {
      minItems: 29,
      maxItems: 29,
      description: 'F0 to F28.',
    }),
    timetable: Type.Array(TrainTrip, {
      maxItems: TRAIN_TIMETABLE_LENGTH,
      description:
        'The trip under way or next to leave, then the ones after it. Empty outside timetable mode.',
    }),
    trips: Type.Integer({
      minimum: 0,
      description: 'Timetable trips completed since start-up.',
    }),
    problem: TrainProblem,
    zones: Type.Array(TrainZoneStats, {
      maxItems: TRAIN_ZONE_LIMIT,
      description:
        'One entry per configured zone, in order. Kept by the gateway since it started.',
    }),
    running_ms: Milliseconds,
    message: Type.Union(
      [Type.String({ maxLength: TRAIN_MESSAGE_LENGTH }), Type.Null()],
      {
        description:
          'Why the train stopped or what it is doing, in plain words.',
      }
    ),
    schedule: Type.Object({
      enabled: Type.Boolean({
        description: 'The schedule is on and the gateway knows the time.',
      }),
      active: Type.Boolean({
        description: 'The current time is between a day’s start and stop.',
      }),
      starts: Type.Union([TrainStart, Type.Null()], {
        description:
          'The next start while the schedule is enabled and not active. Null while active, or with no day enabled.',
      }),
      stops: Type.Union([ClockTime, Type.Null()], {
        description: 'When the active window stops. Null while not active.',
      }),
    }),
    time: Type.Union([ClockTime, Type.Null()], {
      description: 'The gateway’s local time, once its clock is set.',
    }),
    day: Type.Union([Weekday, Type.Null()], {
      description:
        'The gateway’s local day of the week, once its clock is set.',
    }),
  },
  { $id: 'TrainStatus' }
)
export type TrainStatus = Static<typeof TrainStatus>

export const TrainLearnSection = Type.Object(
  {
    address: Type.Integer({
      minimum: 1,
      maximum: 2048,
      description: 'The OPC_INPUT_REP address of the section’s detector.',
    }),
    entered_ms: Type.Integer({
      minimum: 0,
      description:
        'When the train entered it, counted from the start of the measured lap.',
    }),
    cleared_ms: Type.Union([Type.Integer({ minimum: 0 }), Type.Null()], {
      description:
        'When the section last reported clear, counted from the start of the measured lap. Null while it never has.',
    }),
  },
  { $id: 'TrainLearnSection' }
)
export type TrainLearnSection = Static<typeof TrainLearnSection>

export const TrainLearnState = Type.Union(
  [
    Type.Literal('idle'),
    Type.Literal('warming'),
    Type.Literal('measuring'),
    Type.Literal('done'),
    Type.Literal('failed'),
  ],
  {
    $id: 'TrainLearnState',
    description:
      'warming: the first lap, until the first section reports again. measuring: the second lap, recorded. done: back at the first section and stopped.',
  }
)
export type TrainLearnState = Static<typeof TrainLearnState>

export const TrainLearnProblem = Type.Union(
  [
    Type.Literal('timeout'),
    Type.Literal('stopped'),
    Type.Literal('too_many'),
    Type.Null(),
  ],
  {
    description:
      'Why learning failed. timeout: no section reported in time. stopped: the train was stopped, taken over or lost power. too_many: more sections than the gateway records.',
  }
)
export type TrainLearnProblem = Static<typeof TrainLearnProblem>

export const TrainLearn = Type.Object(
  {
    state: TrainLearnState,
    problem: TrainLearnProblem,
    seen: Type.Integer({
      minimum: 0,
      description: 'Sections the train has entered so far in this lap.',
    }),
    lap_ms: Type.Union([Type.Integer({ minimum: 0 }), Type.Null()], {
      description:
        'How long the measured lap took, from the first section to the first section again. Null until done.',
    }),
    sections: Type.Array(TrainLearnSection, {
      maxItems: TRAIN_LEARN_LIMIT,
      description:
        'The measured lap: each section in the order the train entered it, from the first.',
    }),
  },
  {
    $id: 'TrainLearn',
    description:
      'Learning the track: the gateway runs the train forward at regular speed for two laps, the first to warm up, and records the second.',
  }
)
export type TrainLearn = Static<typeof TrainLearn>

export const TrainDrive = Type.Object(
  {
    speed: Type.Optional(ThrottleSpeed),
    direction: Type.Optional(Direction),
    functions: Type.Optional(FunctionChanges),
  },
  { $id: 'TrainDrive' }
)
export type TrainDrive = Static<typeof TrainDrive>
