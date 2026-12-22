/* SPDX-License-Identifier: GPL-3.0-or-later */
import settingsPath from '../../../settings/utils/settingsPath'

/**
 * The path of the village's layout editor: with no building, the map on its buildings tab; with a building's id,
 * centred on it with its sheet open; with `new`, a new building added in view.
 * @param building The building to open, or `new`.
 */
export default function villagePath(building?: number | 'new'): string {
  const path = settingsPath('village', 'layout')
  return building === undefined ? path : `${path}?building=${building}`
}

/** The path of the layout editor open on its scenery tab. */
export const sceneryEditorPath = (): string =>
  `${settingsPath('village', 'layout')}?tab=scenery`

/** The path of the layout editor open on its track tab. */
export const trackEditorPath = (): string =>
  `${settingsPath('village', 'layout')}?tab=track`
