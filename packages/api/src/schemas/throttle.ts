/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import { Direction, SpeedSteps } from './common'

export const ThrottleState = Type.Union([
  Type.Literal('requesting'),
  Type.Literal('claiming'),
  Type.Literal('in_use'),
  Type.Literal('failed'),
  Type.Literal('lost'),
  Type.Literal('released'),
])

export const ThrottleError = Type.Union([
  Type.Literal('no_free_slot'),
  Type.Literal('in_use'),
  Type.Literal('refused'),
  Type.Literal('timeout'),
  Type.Literal('send_failed'),
  Type.Null(),
])

export const LocoAddress = Type.Integer({
  minimum: 0,
  maximum: 9999,
  description: 'Loco address. 0 is the analog loco.',
})

export const ThrottleSpeed = Type.Integer({ minimum: 0, maximum: 126 })

export const Throttle = Type.Object(
  {
    address: LocoAddress,
    state: ThrottleState,
    error: ThrottleError,
    slot: Type.Union([Type.Integer({ minimum: 1, maximum: 119 }), Type.Null()]),
    speed: ThrottleSpeed,
    emergency_stop: Type.Boolean(),
    direction: Direction,
    functions: Type.Array(Type.Boolean(), {
      minItems: 29,
      maxItems: 29,
      description: 'F0 to F28.',
    }),
    speed_steps: SpeedSteps,
  },
  { $id: 'Throttle' }
)
export type Throttle = Static<typeof Throttle>

export const AcquireRequest = Type.Object({
  address: LocoAddress,
  steal: Type.Optional(Type.Boolean({ default: false })),
})
export type AcquireRequest = Static<typeof AcquireRequest>

export const FunctionChanges = Type.Record(
  Type.String({ pattern: '^([0-9]|1[0-9]|2[0-8])$' }),
  Type.Boolean(),
  {
    additionalProperties: false,
    description: 'Function number (0 to 28) to its new state.',
  }
)

export const DriveRequest = Type.Object({
  speed: Type.Optional(ThrottleSpeed),
  direction: Type.Optional(Direction),
  emergency_stop: Type.Optional(Type.Literal(true)),
  functions: Type.Optional(FunctionChanges),
})
export type DriveRequest = Static<typeof DriveRequest>
