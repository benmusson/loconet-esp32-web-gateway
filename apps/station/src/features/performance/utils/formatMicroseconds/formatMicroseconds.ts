/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A duration in µs, ms or s.
 * @param us The duration in microseconds.
 */
export default function formatMicroseconds(us: number): string {
  if (us < 1000) return `${Math.round(us)} µs`
  if (us < 1_000_000) return `${(us / 1000).toFixed(1)} ms`
  return `${(us / 1_000_000).toFixed(2)} s`
}
