/* SPDX-License-Identifier: GPL-3.0-or-later */

export const MINUTES_PER_HOUR = 60
export const MINUTES_PER_DAY = 1440

/**
 * The minute of the day of an HH:MM time.
 * @param text The time.
 */
export function clockMinute(text: string): number {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * MINUTES_PER_HOUR + minutes
}

/**
 * A minute of the day, or of the week, as HH:MM.
 * @param minute The minute.
 */
export function clockText(minute: number): string {
  const ofDay = minute % MINUTES_PER_DAY
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.trunc(ofDay / MINUTES_PER_HOUR))}:${pad(ofDay % MINUTES_PER_HOUR)}`
}
