/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * How long ago a gateway time was, such as `12 s ago`.
 * @param then A gateway time (ms since it started), or null for never.
 * @param now The gateway's current time, or null when unknown.
 */
export default function formatAge(
  then: number | null,
  now: number | null
): string {
  if (then === null) return 'never'
  if (now === null) return ''
  const seconds = Math.max(0, Math.round((now - then) / 1000))
  if (seconds < 2) return 'just now'
  if (seconds < 60) return `${seconds} s ago`
  if (seconds < 3_600) return `${Math.floor(seconds / 60)} min ago`
  return `${Math.floor(seconds / 3_600)} h ago`
}
