/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A wall-clock time with milliseconds, such as `14:03:07.215`.
 * @param time Milliseconds since the epoch.
 */
export default function formatClock(time: number): string {
  const date = new Date(time)
  const pad = (value: number, length = 2) => String(value).padStart(length, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`
}
