/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A wall-clock time as hours and minutes in this browser's time zone, such as `04:32`.
 * @param time Milliseconds since the epoch.
 */
export default function formatTimeOfDay(time: number): string {
  const date = new Date(time)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}
