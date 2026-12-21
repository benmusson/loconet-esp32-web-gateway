/* SPDX-License-Identifier: GPL-3.0-or-later */
export const FUNCTION_COUNT = 29
export const BASIC_FUNCTION_COUNT = 13

/**
 * The function numbers to show: F0..F12, or all of F0..F28.
 * @param showAll Whether to include F13..F28.
 */
export default function shownFunctions(showAll: boolean): number[] {
  const count = showAll ? FUNCTION_COUNT : BASIC_FUNCTION_COUNT
  return Array.from({ length: count }, (_, number) => number)
}
