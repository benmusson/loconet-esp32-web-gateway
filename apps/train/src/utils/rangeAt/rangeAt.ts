/* SPDX-License-Identifier: GPL-3.0-or-later */
import ruleAt from '../ruleAt'

/** The smallest and largest number a setting takes. */
export interface Range {
  min: number
  max: number
}

/**
 * The range of a number setting, read from the schema by its path, such as `zones.*.sensor`.
 * @param path The field's path.
 */
export default function rangeAt(path: string): Range {
  const rule = ruleAt(path)
  return { min: rule?.minimum ?? 0, max: rule?.maximum ?? 0 }
}
