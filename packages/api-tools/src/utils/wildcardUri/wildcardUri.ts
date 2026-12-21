/* SPDX-License-Identifier: GPL-3.0-or-later */
import pathParameters from '../pathParameters'

/**
 * The ESP-IDF HTTP server URI for a path: a trailing `{parameter}` becomes `*`.
 * @param path A path such as `/api/slots/{slot}`.
 * @returns The URI to register.
 * @throws When a parameter is anywhere but the last segment, which the server can't match.
 */
export default function wildcardUri(path: string): string {
  const parameters = pathParameters(path)
  const onlyLast =
    parameters.length === 0 || (parameters.length === 1 && path.endsWith('}'))
  if (!onlyLast) {
    throw new Error(
      `${path}: the ESP-IDF HTTP server only matches a parameter as the last path segment`
    )
  }
  return path.replace(/\{[^}]+\}$/, '*')
}
