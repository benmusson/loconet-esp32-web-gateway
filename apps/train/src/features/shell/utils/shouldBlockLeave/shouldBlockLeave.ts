/* SPDX-License-Identifier: GPL-3.0-or-later */
import topPage from '../topPage'

/**
 * Whether moving from one path to another must first ask about unsaved settings: only when
 * leaving the settings while they differ from what is saved.
 * @param from The path now.
 * @param to The path being opened.
 * @param unsaved Whether the settings have unsaved changes.
 */
export default function shouldBlockLeave(
  from: string,
  to: string,
  unsaved: boolean
): boolean {
  return unsaved && topPage(from) === 'settings' && topPage(to) !== 'settings'
}
