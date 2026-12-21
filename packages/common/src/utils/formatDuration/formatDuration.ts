/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A duration in words as its two largest units, such as `59 s`, `1 min 10 s`, `2 h 5 min` or
 * `3 d 4 h`. A second unit of zero is left out, and a negative duration is `0 s`.
 * @param milliseconds The duration.
 */
export default function formatDuration(milliseconds: number): string {
  const seconds = Math.round(Math.max(0, milliseconds) / 1000)
  const days = Math.floor(seconds / 86_400)
  const hours = Math.floor(seconds / 3_600) % 24
  const minutes = Math.floor(seconds / 60) % 60
  const pair = (big: string, small: number, unit: string) =>
    small === 0 ? big : `${big} ${small} ${unit}`
  if (days > 0) return pair(`${days} d`, hours, 'h')
  if (hours > 0) return pair(`${hours} h`, minutes, 'min')
  if (minutes > 0) return pair(`${minutes} min`, seconds % 60, 's')
  return `${seconds} s`
}
