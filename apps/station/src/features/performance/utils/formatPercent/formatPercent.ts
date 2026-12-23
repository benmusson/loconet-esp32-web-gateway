/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A fraction as a whole percentage, or with one decimal below 10%.
 * @param fraction The fraction, 0 to 1.
 */
export default function formatPercent(fraction: number): string {
  const percent = Math.max(0, fraction) * 100
  return `${percent < 10 ? percent.toFixed(1) : Math.round(percent)}%`
}
