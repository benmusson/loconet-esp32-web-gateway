/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiError } from '@loconet-web-gateway/api'

import isApiError from '../utils/isApiError'
import parseJson from '../utils/parseJson'

export type ErrorCode = ApiError['error']['code']

/**
 * An error the gateway answered with, or a failure to reach it (status 0).
 */
export class GatewayError extends Error {
  readonly status: number
  readonly code: ErrorCode | null

  constructor(message: string, status: number, code: ErrorCode | null) {
    super(message)
    this.name = 'GatewayError'
    this.status = status
    this.code = code
  }
}

/**
 * The error for a failed response, using the gateway's `{"error": {"code", "message"}}` body when
 * there is one.
 * @param status The HTTP status.
 * @param statusText The HTTP status text.
 * @param text The response body.
 */
export function responseError(
  status: number,
  statusText: string,
  text: string
): GatewayError {
  const body = parseJson(text)
  if (isApiError(body)) {
    return new GatewayError(body.error.message, status, body.error.code)
  }
  return new GatewayError(`${status} ${statusText}`.trim(), status, null)
}

/**
 * Send a request to the gateway and return its body: parsed when it is JSON, else as text.
 * @param method The HTTP method.
 * @param path The path, such as `/api/power`.
 * @param body A body to send as JSON.
 * @throws GatewayError when the gateway answers with an error or cannot be reached.
 */
export default async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers:
      body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new GatewayError('The gateway cannot be reached.', 0, null)
  })
  const text = await response.text()
  if (!response.ok) {
    throw responseError(response.status, response.statusText, text)
  }
  if (!text) return undefined as T
  const isJson = response.headers.get('Content-Type')?.includes('json')
  return (isJson ? parseJson(text) : text) as T
}
