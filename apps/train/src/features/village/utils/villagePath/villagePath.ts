/* SPDX-License-Identifier: GPL-3.0-or-later */
import settingsPath from '../../../settings/utils/settingsPath'

/**
 * The path of the village's map editor: with no building, just the map; with a building's id, centred on it with its
 * sheet open; with `new`, a new building added in view.
 * @param building The building to open, or `new`.
 */
export default function villagePath(building?: number | 'new'): string {
  const path = settingsPath('village', 'arrange')
  return building === undefined ? path : `${path}?building=${building}`
}
