/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiResponse } from '@loconet-web-gateway/api-tools'
import type { TSchema } from '@sinclair/typebox'

import { ApiError } from '../schemas'

export function json<T extends TSchema>(
  description: string,
  schema: T
): { description: string; schema: T } {
  return { description, schema }
}

export const badRequest: ApiResponse = json(
  'The request is malformed or a value is out of range',
  ApiError
)
export const notFound: ApiResponse = json(
  'Not seen on the bus, or no such throttle',
  ApiError
)
export const conflict: ApiResponse = json(
  'Not possible in the current state',
  ApiError
)
export const unavailable: ApiResponse = json(
  'The send queue or throttle table is full; try again',
  ApiError
)
