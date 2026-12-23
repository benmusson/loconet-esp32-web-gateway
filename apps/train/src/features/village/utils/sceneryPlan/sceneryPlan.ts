/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../../utils/geometry'

export type SpriteKind =
  | 'shop'
  | 'timbered'
  | 'terrace'
  | 'tree'
  | 'lamp'
  | 'carriage'
  | 'christmasTree'
  | 'carolers'

export type PlannedSprite = [
  kind: SpriteKind,
  x: number,
  y: number,
  scale: number,
  tint: number,
]

export interface PlannedMountain {
  x: number
  y: number
  scale: number
  flip: boolean
}

/** How wide and tall each kind of sprite is drawn, standing on its base. */
export const SPRITE_SIZE: Record<
  SpriteKind,
  { width: number; height: number }
> = {
  shop: { width: 22, height: 38 },
  timbered: { width: 26, height: 36 },
  terrace: { width: 36, height: 34 },
  tree: { width: 11, height: 25 },
  lamp: { width: 5, height: 17 },
  carriage: { width: 36, height: 20 },
  christmasTree: { width: 30, height: 48 },
  carolers: { width: 18, height: 13 },
}

const BACK_ROW: PlannedSprite[] = [
  ['shop', 129, 79, 1, 0],
  ['timbered', 154, 79, 1, 1],
  ['tree', 174, 79, 1, 2],
  ['terrace', 198, 79, 1, 3],
  ['shop', 228, 79, 1, 0],
  ['tree', 246, 79, 1, 1],
  ['shop', 263, 79, 1, 2],
  ['timbered', 288, 79, 1, 3],
  ['tree', 308, 79, 1, 0],
  ['terrace', 332, 79, 1, 1],
  ['timbered', 364, 79, 1, 2],
  ['shop', 389, 79, 1, 3],
  ['tree', 406, 79, 1, 0],
  ['tree', 418, 79, 1, 1],
  ['shop', 436, 79, 1, 2],
  ['timbered', 461, 79, 1, 3],
  ['tree', 480, 79, 1, 0],
  ['terrace', 505, 79, 1, 1],
  ['shop', 535, 79, 1, 2],
  ['tree', 552, 79, 1, 3],
  ['shop', 570, 79, 1, 0],
  ['timbered', 595, 79, 1, 1],
  ['tree', 614, 79, 1, 2],
  ['terrace', 639, 79, 1, 3],
  ['timbered', 671, 79, 1, 0],
  ['shop', 696, 79, 1, 1],
]

const LEFT_BACK: PlannedSprite[] = [
  ['timbered', 78, 136, 0.9, 1],
  ['tree', 95, 136, 0.9, 2],
  ['shop', 111, 136, 0.9, 3],
  ['terrace', 138, 136, 0.9, 0],
  ['tree', 160, 136, 0.9, 1],
  ['shop', 176, 136, 0.9, 2],
  ['tree', 192, 136, 0.9, 3],
  ['timbered', 210, 136, 0.9, 0],
  ['tree', 227, 136, 0.9, 1],
  ['shop', 243, 136, 0.9, 2],
]

const LEFT_MIDDLE: PlannedSprite[] = [
  ['tree', 71, 176, 0.9, 2],
  ['terrace', 93, 176, 0.9, 3],
  ['shop', 120, 176, 0.9, 0],
  ['tree', 136, 176, 0.9, 1],
  ['timbered', 154, 176, 0.9, 2],
  ['tree', 171, 176, 0.9, 3],
  ['tree', 182, 176, 0.9, 0],
  ['terrace', 204, 176, 0.9, 1],
]

const LEFT_FRONT: PlannedSprite[] = [
  ['tree', 81, 213, 0.85, 3],
  ['shop', 96, 213, 0.85, 0],
  ['tree', 111, 213, 0.85, 1],
  ['timbered', 127, 213, 0.85, 2],
  ['tree', 144, 213, 0.85, 3],
]

const MIDDLE: PlannedSprite[] = [
  ['shop', 259, 157, 0.85, 0],
  ['tree', 274, 157, 0.85, 1],
  ['timbered', 291, 157, 0.85, 2],
  ['shop', 313, 157, 0.85, 3],
  ['tree', 328, 157, 0.85, 0],
  ['terrace', 349, 157, 0.85, 1],
  ['timbered', 376, 157, 0.85, 2],
  ['tree', 393, 157, 0.85, 3],
  ['shop', 408, 157, 0.85, 0],
  ['tree', 423, 157, 0.85, 1],
  ['shop', 438, 157, 0.85, 2],
  ['tree', 453, 157, 0.85, 3],
  ['timbered', 469, 157, 0.85, 0],
  ['shop', 491, 166, 0.85, 1],
  ['tree', 506, 173, 0.85, 2],
]

const MIDDLE_TREES: PlannedSprite[] = [
  ['tree', 244, 122, 0.7, 0],
  ['tree', 266, 122, 0.7, 1],
  ['tree', 287, 122, 0.7, 2],
  ['tree', 309, 122, 0.7, 3],
  ['tree', 331, 122, 0.7, 0],
  ['tree', 352, 122, 0.7, 1],
  ['tree', 374, 122, 0.7, 2],
  ['tree', 396, 122, 0.7, 3],
  ['tree', 417, 122, 0.7, 0],
  ['tree', 439, 122, 0.7, 1],
  ['tree', 461, 122, 0.7, 2],
  ['tree', 483, 122, 0.7, 3],
  ['tree', 504, 122, 0.7, 0],
]

const RIGHT_BACK: PlannedSprite[] = [
  ['terrace', 544, 140, 0.9, 2],
  ['tree', 566, 140, 0.9, 3],
  ['shop', 582, 140, 0.9, 0],
  ['timbered', 605, 140, 0.9, 1],
  ['tree', 622, 140, 0.9, 2],
  ['shop', 638, 140, 0.9, 3],
  ['terrace', 665, 140, 0.9, 0],
  ['tree', 688, 140, 0.9, 1],
  ['terrace', 710, 140, 0.9, 2],
  ['tree', 732, 140, 0.9, 3],
]

const RIGHT_MIDDLE: PlannedSprite[] = [
  ['shop', 594, 188, 0.85, 1],
  ['tree', 609, 188, 0.85, 2],
  ['timbered', 626, 188, 0.85, 3],
  ['tree', 643, 188, 0.85, 0],
  ['shop', 658, 188, 0.85, 1],
  ['tree', 673, 188, 0.85, 2],
  ['shop', 688, 188, 0.85, 3],
  ['tree', 703, 188, 0.85, 0],
  ['timbered', 720, 188, 0.85, 1],
  ['tree', 736, 188, 0.85, 2],
]

const RIGHT_FRONT: PlannedSprite[] = [
  ['shop', 659, 292, 0.85, 2],
  ['tree', 674, 292, 0.85, 3],
  ['timbered', 691, 292, 0.85, 0],
  ['tree', 708, 292, 0.85, 1],
  ['shop', 723, 292, 0.85, 2],
]

const BEHIND_BACK_ROW: PlannedSprite[] = Array.from(
  { length: 21 },
  (_, index): PlannedSprite => [
    'tree',
    134 + index * 27,
    62 + (index % 2) * 3,
    0.9 + (index % 3) * 0.1,
    index,
  ]
)

const BY_THE_ROCKS: PlannedSprite[] = [
  ['tree', 46, 70, 1.1, 0],
  ['tree', 66, 78, 0.9, 1],
  ['tree', 88, 72, 1, 2],
  ['timbered', 108, 76, 0.8, 3],
  ['tree', 24, 96, 1, 1],
  ['tree', 714, 80, 1, 0],
  ['shop', 734, 92, 0.8, 1],
  ['tree', 752, 98, 1.1, 2],
  ['tree', 772, 112, 0.9, 0],
  ['tree', 790, 132, 1, 1],
  ['tree', 694, 74, 0.9, 2],
]

const RIGHT_SQUARE: PlannedSprite[] = [
  ['christmasTree', 668, 252, 1, 0],
  ['carolers', 640, 256, 1, 0],
  ['lamp', 700, 254, 1, 0],
  ['tree', 618, 236, 0.9, 1],
  ['tree', 722, 238, 0.9, 2],
]

const FRONT: PlannedSprite[] = [
  ['carriage', 262, 300, 1, 0],
  ['carriage', 450, 302, 1, 1],
  ['lamp', 212, 288, 1, 0],
  ['lamp', 340, 288, 1, 0],
  ['lamp', 430, 288, 1, 0],
  ['tree', 150, 276, 1, 0],
  ['tree', 26, 262, 1, 2],
  ['tree', 40, 318, 0.9, 1],
  ['timbered', 196, 270, 0.85, 2],
  ['shop', 222, 262, 0.85, 1],
  ['tree', 240, 276, 0.8, 0],
  ['tree', 250, 214, 0.9, 1],
  ['tree', 268, 232, 0.8, 2],
  ['timbered', 300, 242, 0.85, 3],
  ['tree', 330, 246, 1, 0],
  ['tree', 352, 266, 0.9, 1],
  ['shop', 455, 252, 0.85, 3],
  ['tree', 472, 218, 0.9, 2],
  ['tree', 492, 242, 0.85, 0],
  ['tree', 520, 272, 0.9, 1],
  ['tree', 786, 250, 0.9, 1],
  ['lamp', 776, 280, 1, 0],
  ['shop', 240, 208, 0.85, 2],
  ['tree', 258, 210, 0.8, 1],
  ['timbered', 278, 212, 0.85, 0],
  ['shop', 300, 212, 0.85, 1],
  ['tree', 318, 214, 0.8, 2],
  ['terrace', 446, 210, 0.85, 1],
  ['tree', 468, 214, 0.8, 0],
  ['tree', 60, 262, 1, 0],
  ['tree', 132, 258, 0.9, 1],
  ['tree', 16, 300, 1.1, 2],
  ['tree', 150, 300, 0.9, 0],
]

/** A named stretch of the village, such as the back row along the window. */
export interface SpriteGroup {
  name: string
  label: string
  sprites: readonly PlannedSprite[]
}

/** The village around the loop by stretch, back to front, each sprite in plan units standing on its base. */
export const SPRITE_GROUPS: readonly SpriteGroup[] = [
  { name: 'behind', label: 'Behind the back row', sprites: BEHIND_BACK_ROW },
  { name: 'rocks', label: 'By the rocks', sprites: BY_THE_ROCKS },
  { name: 'back', label: 'Back row', sprites: BACK_ROW },
  { name: 'left-back', label: 'Left end, back', sprites: LEFT_BACK },
  { name: 'left-middle', label: 'Left end, middle', sprites: LEFT_MIDDLE },
  { name: 'left-front', label: 'Left end, front', sprites: LEFT_FRONT },
  { name: 'middle-trees', label: 'Middle trees', sprites: MIDDLE_TREES },
  { name: 'middle', label: 'Middle row', sprites: MIDDLE },
  { name: 'right-back', label: 'Right end, back', sprites: RIGHT_BACK },
  { name: 'right-middle', label: 'Right end, middle', sprites: RIGHT_MIDDLE },
  { name: 'right-square', label: 'Right square', sprites: RIGHT_SQUARE },
  { name: 'right-front', label: 'Right end, front', sprites: RIGHT_FRONT },
  { name: 'front', label: 'Front', sprites: FRONT },
]

/** The village around the loop, in plan units: each sprite stands on its base. */
export const SPRITES: readonly PlannedSprite[] = SPRITE_GROUPS.flatMap(
  (group) => group.sprites
)

/** The snowy rocks at each end of the layout, behind the track; each sits on its middle. */
export const MOUNTAINS: readonly PlannedMountain[] = [
  { x: 20, y: 120, scale: 1, flip: false },
  { x: 784, y: 150, scale: 1.1, flip: true },
]

/** The skating pond at the front left corner. */
export const POND: MapPoint & { width: number; height: number } = {
  x: 86,
  y: 284,
  width: 98,
  height: 44,
}

/** The lane along the front where the carriages go. */
export const LANE: readonly MapPoint[] = [
  { x: 180, y: 302 },
  { x: 300, y: 298 },
  { x: 420, y: 302 },
  { x: 500, y: 302 },
]

/** The lights on the Christmas tree, from its base. */
export const TREE_LIGHTS: [number, number][] = [
  [-6, -36],
  [5, -30],
  [-9, -22],
  [8, -16],
  [-12, -9],
  [2, -12],
  [11, -7],
  [-2, -40],
]
