/* SPDX-License-Identifier: GPL-3.0-or-later */

const count = (number: number, one: string, many: string) =>
  number === 1 ? `1 ${one}` : `${number} ${many}`

/**
 * What stands on the track, in a few words, such as `2 buildings and 1 piece of scenery are on the track`.
 * @param buildings How many of the village's buildings stand on the track.
 * @param scenery How many pieces of scenery stand on the track.
 */
export default function onTrackWords(
  buildings: number,
  scenery: number
): string {
  const parts = [
    ...(buildings > 0 ? [count(buildings, 'building', 'buildings')] : []),
    ...(scenery > 0
      ? [count(scenery, 'piece of scenery', 'pieces of scenery')]
      : []),
  ]
  const verb = buildings + scenery === 1 ? 'is' : 'are'
  return `${parts.join(' and ')} ${verb} on the track`
}
