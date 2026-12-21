/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Seconds left as they show on a countdown: `45` under a minute, `1:05` from a minute up.
 * @param seconds Whole seconds left.
 */
export default function countdownFace(seconds: number): string {
  if (seconds < 60) return String(seconds)
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
