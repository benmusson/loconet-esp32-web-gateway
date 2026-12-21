/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The values that appear more than once, each repeat listed again.
 * @param values The values to check.
 * @returns Every value after its first occurrence.
 */
export default function duplicates(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index)
}
