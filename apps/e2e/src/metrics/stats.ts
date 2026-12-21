/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * The value below which a share of the values fall, by nearest rank.
 * @param values The values.
 * @param share The share, from 0 to 1.
 */
export function percentile(values: number[], share: number): number {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const rank = Math.ceil(share * sorted.length) - 1
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank))]
}

/**
 * Round to a number of decimal places.
 * @param value The value.
 * @param places Decimal places, one by default.
 */
export const round = (value: number, places = 1) =>
  Math.round(value * 10 ** places) / 10 ** places

/**
 * The total of the values.
 * @param values The values.
 */
export const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0)

/**
 * The mean of the values, 0 when there are none.
 * @param values The values.
 */
export const mean = (values: number[]) =>
  values.length ? sum(values) / values.length : 0

/**
 * The differences between neighbouring values.
 * @param values The values in order.
 */
export const deltas = (values: number[]) =>
  values.slice(1).map((value, index) => value - values[index])
