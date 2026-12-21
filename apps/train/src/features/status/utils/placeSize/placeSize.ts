/* SPDX-License-Identifier: GPL-3.0-or-later */
export type PlaceSize = 'display' | 'title1' | 'title2'

/**
 * The type size that fits a place name on one line of the status panel: the large display size
 * for a name, smaller steps for a sentence.
 * @param place The words to show.
 */
export default function placeSize(place: string): PlaceSize {
  if (place.length <= 15) return 'display'
  return place.length <= 21 ? 'title1' : 'title2'
}
