/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * The path of the village editor, opened on one building when given, such as `/village?building=4`.
 * @param building The id of the building to open.
 */
export default function villagePath(building?: number): string {
  return building === undefined ? '/village' : `/village?building=${building}`
}
