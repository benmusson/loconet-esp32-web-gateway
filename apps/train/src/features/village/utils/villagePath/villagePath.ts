/* SPDX-License-Identifier: GPL-3.0-or-later */
import settingsPath from '../../../settings/utils/settingsPath'

/**
 * The path of the page that arranges the village, opened on one building when given, such as
 * `/settings/village/arrange?building=4`.
 * @param building The id of the building to open.
 */
export default function villagePath(building?: number): string {
  const path = settingsPath('village', 'arrange')
  return building === undefined ? path : `${path}?building=${building}`
}
