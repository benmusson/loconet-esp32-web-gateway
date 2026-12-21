/* SPDX-License-Identifier: GPL-3.0-or-later */
/** The content type of a body or response that gives no other. */
export const jsonContentType = 'application/json'

/**
 * Whether a body or response is JSON.
 * @param contentType Its content type, if it gives one.
 * @returns True for JSON or no content type.
 */
export function isJsonContent(contentType: string | undefined): boolean {
  return (contentType ?? jsonContentType) === jsonContentType
}
