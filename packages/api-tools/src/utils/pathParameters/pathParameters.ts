/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The names of the `{parameters}` in a route path.
 * @param path A path such as `/api/slots/{slot}`.
 * @returns The names, in path order.
 */
export default function pathParameters(path: string): string[] {
  return [...path.matchAll(/\{([^}]+)\}/g)].map((match) => match[1])
}
