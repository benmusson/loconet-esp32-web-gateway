/* SPDX-License-Identifier: GPL-3.0-or-later */
export type BuildingKind =
  | 'station'
  | 'church'
  | 'shop'
  | 'bakery'
  | 'toyshop'
  | 'inn'
  | 'cottage'
  | 'townhouse'
  | 'mill'
  | 'bridge'
  | 'pond'
  | 'grove'
  | 'tower'

const byWord: [RegExp, BuildingKind][] = [
  [/church|chapel|cathedral|abbey|vicar/i, 'church'],
  [/bridge|viaduct|river|brook|stream/i, 'bridge'],
  [/pond|lake|skat|ice|rink/i, 'pond'],
  [/farm|forest|wood|grove|tree|orchard|park/i, 'grove'],
  [/mill|works|brewery|factory/i, 'mill'],
  [/inn|pub|tavern|hotel|arms|ale/i, 'inn'],
  [/clock|tower|hall|school|square/i, 'tower'],
  [/bake|bread|cake|pastr|bun/i, 'bakery'],
  [/toy|doll|game|gift/i, 'toyshop'],
  [/station|halt|depot|junction/i, 'station'],
  [/shop|market|store|butcher|grocer|post|sweet|tailor|book|draper/i, 'shop'],
]

const FALLBACKS: BuildingKind[] = ['cottage', 'shop', 'townhouse']

/**
 * The building drawn beside a zone on the village map, chosen from words in its name, such as a
 * church for `St Mary's Church` or a bakery for `Bakery`. Names without a clue get cottages,
 * shops and townhouses in turn, so neighbours never look the same.
 * A station always gets its station house.
 * @param name The zone's name.
 * @param number The zone number, counted from 1.
 * @param station Whether the zone is a station.
 */
export default function buildingFor(
  name: string,
  number: number,
  station = false
): BuildingKind {
  if (station) return 'station'
  return (
    byWord.find(([words]) => words.test(name))?.[1] ??
    FALLBACKS[(number - 1) % FALLBACKS.length]
  )
}
