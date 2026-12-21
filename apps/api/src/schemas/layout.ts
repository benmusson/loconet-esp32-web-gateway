/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import { Direction, Milliseconds, SpeedSteps, SwitchDirection } from './common'

export const Power = Type.Object(
  {
    state: Type.Union([
      Type.Literal('on'),
      Type.Literal('off'),
      Type.Literal('emergency_stop'),
      Type.Literal('unknown'),
    ]),
    updated_ms: Type.Union([Milliseconds, Type.Null()]),
  },
  { $id: 'Power' }
)
export type Power = Static<typeof Power>

export const SlotStatus = Type.Object({
  activity: Type.Union([
    Type.Literal('free'),
    Type.Literal('common'),
    Type.Literal('idle'),
    Type.Literal('in_use'),
  ]),
  consist: Type.Union([
    Type.Literal('none'),
    Type.Literal('top'),
    Type.Literal('mid'),
    Type.Literal('member'),
  ]),
  speed_steps: SpeedSteps,
  advanced_consisting: Type.Boolean(),
})

export const TrackStatus = Type.Object({
  power: Type.Boolean(),
  running: Type.Boolean(),
  loconet_1_1: Type.Boolean(),
  programming_busy: Type.Boolean(),
})

export const Slot = Type.Object(
  {
    slot: Type.Integer({ minimum: 1, maximum: 127 }),
    status: SlotStatus,
    address: Type.Integer({ minimum: 0, maximum: 16383 }),
    speed: Type.Integer({
      minimum: 0,
      maximum: 127,
      description:
        "The slot's speed byte: 0 stop, 1 emergency stop, 2 to 127 moving.",
    }),
    direction: Direction,
    functions: Type.Array(Type.Union([Type.Boolean(), Type.Null()]), {
      minItems: 13,
      maxItems: 13,
      description:
        'F0 to F12. F9 to F12 are null until an OPC_LOCO_F912 for this slot is seen.',
    }),
    track: TrackStatus,
    throttle_id: Type.Integer({ minimum: 0, maximum: 16383 }),
    updated_ms: Milliseconds,
  },
  { $id: 'Slot' }
)
export type Slot = Static<typeof Slot>

export const Switch = Type.Object(
  {
    address: Type.Integer({ minimum: 1, maximum: 2048 }),
    direction: SwitchDirection,
    updated_ms: Milliseconds,
  },
  { $id: 'Switch' }
)
export type Switch = Static<typeof Switch>

export const Sensor = Type.Object(
  {
    address: Type.Integer({ minimum: 1, maximum: 2048 }),
    source: Type.Union([Type.Literal('aux'), Type.Literal('switch')], {
      description: 'The I bit: which DS54 input reported.',
    }),
    state: Type.Union([Type.Literal('on'), Type.Literal('off')]),
    updated_ms: Milliseconds,
  },
  { $id: 'Sensor' }
)
export type Sensor = Static<typeof Sensor>
