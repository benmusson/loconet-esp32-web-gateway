/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CErrors } from '../../types'
import { constantName, functionPrefix, typeName } from '../cSymbols'
import { cString, docComment } from '../cText'

const reasons: Record<number, string> = {
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error',
  503: 'Service Unavailable',
}

function statusLine(status: number): string {
  const reason = reasons[status]
  if (!reason)
    throw new Error(`The C routes can't reply with error status ${status}`)
  return `${status} ${reason}`
}

/**
 * The constant of the first error code with an HTTP status.
 * @param errors The error body.
 * @param status Such as 400.
 * @returns Such as `API_ERROR_CODE_BAD_REQUEST`.
 * @throws When no code has that status.
 */
export function errorConstant(errors: CErrors, status: number): string {
  const code = errors.code.values.find(
    (value) => errors.statuses[value] === status
  )
  if (!code) throw new Error(`No error code has status ${status}`)
  return constantName(errors.code.id, code)
}

/**
 * The declaration of `api_reply_error`, which sends the error body.
 * @param errors The error body.
 * @returns The lines.
 */
export function errorDeclarations(errors: CErrors): string[] {
  return [
    ...docComment(
      'Reply with the error body: @p code, the HTTP status the API gives it, and @p message.'
    ),
    `esp_err_t api_reply_error(httpd_req_t *req, ${typeName(errors.code.id)} code, const char *message);`,
    '',
  ]
}

/**
 * The status table and `api_reply_error`, which sends the error body with a code's HTTP status.
 * @param errors The error body.
 * @returns The lines.
 */
export default function cErrors(errors: CErrors): string[] {
  const code = typeName(errors.code.id)
  return [
    'static const char *const api_error_statuses[] = {',
    ...errors.code.values.map(
      (value) =>
        `    [${constantName(errors.code.id, value)}] = ${cString(statusLine(errors.statuses[value]))},`
    ),
    '};',
    '',
    `esp_err_t api_reply_error(httpd_req_t *const req, const ${code} code, const char *const message) {`,
    `    const ${typeName(errors.body.id)} body = {.${errors.codeMember} = code, .${errors.messageMember} = message};`,
    `    return web_server_send_codec(req, api_error_statuses[code], &${functionPrefix(errors.body.id)}_codec, &body);`,
    '}',
    '',
  ]
}
