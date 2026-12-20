import type { ApiResponse } from '@esp32-web/api-tools'
import type { TSchema } from '@sinclair/typebox'

import { ApiError } from '../schemas'

export function json(description: string, schema: TSchema): ApiResponse {
  return { description, schema }
}

export const badRequest = json(
  'The request is malformed or a value is out of range',
  ApiError
)
export const notFound = json(
  'Not seen on the bus, or no such throttle',
  ApiError
)
export const conflict = json('Not possible in the current state', ApiError)
export const unavailable = json(
  'The send queue or throttle table is full; try again',
  ApiError
)
