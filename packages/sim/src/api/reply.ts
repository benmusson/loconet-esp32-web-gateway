/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { ServerResponse } from 'node:http'

/** What a route handler answers with: JSON, plain text or an empty body. */
export interface Reply {
  status: number
  json?: unknown
  text?: string
}

/**
 * A JSON reply, or an empty one when there is no body.
 * @param status The HTTP status.
 * @param json The body.
 */
export const reply = (status: number, json?: unknown): Reply => ({
  status,
  json,
})

/**
 * A gateway style error reply.
 * @param status The HTTP status.
 * @param code The error code.
 * @param message What went wrong.
 */
const errorReply = (status: number, code: string, message: string) =>
  reply(status, { error: { code, message } })

/**
 * A 400 reply.
 * @param message What is wrong with the request.
 */
export const badRequest = (message: string) =>
  errorReply(400, 'bad_request', message)

/**
 * A 404 reply.
 * @param message What was not found.
 */
export const notFound = (message: string) =>
  errorReply(404, 'not_found', message)

/**
 * A 409 reply.
 * @param message Why it isn't possible now.
 */
export const conflict = (message: string) =>
  errorReply(409, 'conflict', message)

/**
 * Write a reply.
 * @param response The response to write to.
 * @param answer The reply.
 */
export function send(response: ServerResponse, answer: Reply): void {
  if (answer.text !== undefined) {
    response.writeHead(answer.status, { 'Content-Type': 'text/plain' })
    response.end(answer.text)
    return
  }
  if (answer.json === undefined) {
    response.writeHead(answer.status)
    response.end()
    return
  }
  response.writeHead(answer.status, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(answer.json))
}
