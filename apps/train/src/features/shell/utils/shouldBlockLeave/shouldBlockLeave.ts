/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Whether moving from one page to another must first ask about unsaved settings: only when
 * leaving the settings while they differ from what is saved.
 * @param from The page now.
 * @param to The page being opened.
 * @param unsaved Whether the settings have unsaved changes.
 */
export default function shouldBlockLeave(
  from: string,
  to: string,
  unsaved: boolean
): boolean {
  return unsaved && from === 'settings' && to !== 'settings'
}
