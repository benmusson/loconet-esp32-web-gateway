/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface FlagKeys {
  minimum: number
  maximum: number
}

/**
 * The keys a record of flags allows, when its key pattern matches exactly the plain decimal numbers in one range
 * below 32, such as `^([0-9]|1[0-9]|2[0-8])$` for 0 to 28.
 * @param pattern The record's key pattern.
 * @returns The range, or undefined when the pattern is anything else.
 */
export default function flagKeys(pattern: string): FlagKeys | undefined {
  const expression = new RegExp(pattern)
  const keys = Array.from({ length: 100 }, (_, key) => key).filter((key) =>
    expression.test(String(key))
  )
  if (keys.length === 0) return undefined
  const minimum = keys[0]
  const maximum = keys[keys.length - 1]
  const contiguous = keys.length === maximum - minimum + 1
  const padded = ['00', '01', '-1', '+1', ' 1', '1.0'].some((key) =>
    expression.test(key)
  )
  if (!contiguous || padded || maximum > 31) return undefined
  return { minimum, maximum }
}
