/* SPDX-License-Identifier: GPL-3.0-or-later */
import plaqueWidth from '../plaqueWidth'

export interface LabelSize {
  text: string
  width: number
  height: number
  scale: number
}

export const STATION_LETTERING = 1.25
const PLAQUE_HEIGHT = 15
const SIGN_HEIGHT = 30

/**
 * The text on a zone's nameplate or station sign and the room it takes on the map.
 * @param name The zone's name.
 * @param station Whether the zone is a station, which gets a larger sign on posts.
 * @param scale How much larger than usual names are drawn on this map.
 */
export default function labelSize(
  name: string,
  station: boolean,
  scale: number
): LabelSize {
  const { text, width } = plaqueWidth(name, station ? STATION_LETTERING : 1)
  const height = station ? SIGN_HEIGHT : PLAQUE_HEIGHT
  return { text, width: width * scale, height: height * scale, scale }
}
