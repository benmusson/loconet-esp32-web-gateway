/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The numbers of the functions that are on; unknown (null) counts as off.
 * @param functions Function states indexed by number.
 */
export default function functionsOn(
  functions: readonly (boolean | null)[]
): number[] {
  return functions.flatMap((on, number) => (on ? [number] : []))
}
