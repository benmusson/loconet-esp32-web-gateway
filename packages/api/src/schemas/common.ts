/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

export const Direction = Type.Union(
  [Type.Literal('forward'), Type.Literal('reverse')],
  {
    $id: 'Direction',
  }
)
export type Direction = Static<typeof Direction>

export const SwitchDirection = Type.Union(
  [Type.Literal('closed'), Type.Literal('thrown')],
  {
    $id: 'SwitchDirection',
  }
)
export type SwitchDirection = Static<typeof SwitchDirection>

export const SpeedSteps = Type.Union(
  [
    Type.Literal('28'),
    Type.Literal('28_trinary'),
    Type.Literal('14'),
    Type.Literal('128'),
  ],
  { $id: 'SpeedSteps' }
)
export type SpeedSteps = Static<typeof SpeedSteps>

export const ClockTime = Type.String({
  minLength: 5,
  maxLength: 5,
  pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$',
  description: 'Local time as HH:MM.',
})

export const Milliseconds = Type.Integer({
  minimum: 0,
  description: 'Milliseconds since the gateway started.',
})

export const ErrorCode = Type.Union([
  Type.Literal('bad_request'),
  Type.Literal('not_found'),
  Type.Literal('conflict'),
  Type.Literal('queue_full'),
  Type.Literal('throttles_full'),
  Type.Literal('internal'),
])

export const ApiError = Type.Object(
  {
    error: Type.Object({
      code: ErrorCode,
      message: Type.String(),
    }),
  },
  { $id: 'Error' }
)
export type ApiError = Static<typeof ApiError>
