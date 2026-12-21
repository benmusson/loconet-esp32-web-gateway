/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TIME_ZONES } from '../timeZoneForIana'

/**
 * The choices for a time zone picker. A POSIX string that is not in the list is kept as its own
 * choice, so saving does not change it.
 * @param current The time zone saved now.
 */
export default function timeZoneChoices(current: string) {
  const choices = TIME_ZONES.map((option) => ({
    value: option.posix,
    label: option.label,
  }))
  const known = choices.some((choice) => choice.value === current)
  return known || current === ''
    ? choices
    : [...choices, { value: current, label: `Other (${current})` }]
}
