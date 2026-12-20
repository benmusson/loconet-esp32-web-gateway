import type { IncomingMessage, ServerResponse } from 'node:http'

/** A request as the route handlers see it. */
export interface SimRequest {
  method: string
  path: string
  body: () => Promise<unknown>
}

/** What a route handler answers with: JSON, plain text or an empty body. */
export interface Reply {
  status: number
  json?: unknown
  text?: string
}

/** A route handler; it answers undefined for requests it does not serve. */
export type Handler = (
  request: SimRequest
) => Reply | undefined | Promise<Reply | undefined>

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
export const errorReply = (status: number, code: string, message: string) =>
  reply(status, { error: { code, message } })

/**
 * The request's JSON body: an empty object when there is none and null when it is not JSON.
 * @param request The incoming request.
 */
export function readBody(request: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    let text = ''
    request.on('data', (chunk) => {
      text += chunk
    })
    request.on('end', () => {
      try {
        resolve(text ? JSON.parse(text) : {})
      } catch {
        resolve(null)
      }
    })
  })
}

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
