/* SPDX-License-Identifier: GPL-3.0-or-later */
const texts: Record<number, [string, string]> = {
  200: ['200 OK', 'ok'],
  201: ['201 Created', 'created'],
  202: ['202 Accepted', 'accepted'],
  204: ['204 No Content', 'no_content'],
}

/**
 * The status line and the reply function suffix for a success status.
 * @param status An HTTP status, such as 202.
 * @returns Such as `['202 Accepted', 'accepted']`.
 * @throws For a status the generator doesn't reply with.
 */
export default function statusText(status: number): [string, string] {
  const text = texts[status]
  if (!text) throw new Error(`The C routes can't reply with status ${status}`)
  return text
}
