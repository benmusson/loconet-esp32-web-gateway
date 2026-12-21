/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * An API code such as `bus_busy` as words: `bus busy`.
 * @param code A snake_case code.
 */
export default function humanize(code: string): string {
  return code.replace(/_/g, ' ')
}
