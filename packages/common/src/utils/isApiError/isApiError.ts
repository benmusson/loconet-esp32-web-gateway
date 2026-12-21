/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiError } from '@loconet-web-gateway/api'

/**
 * Whether a response body is the gateway's `{"error": {"code", "message"}}`.
 * @param body A parsed response body.
 */
export default function isApiError(body: unknown): body is ApiError {
  const error = (body as ApiError | null)?.error
  return typeof error?.message === 'string' && typeof error.code === 'string'
}
