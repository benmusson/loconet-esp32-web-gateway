/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapLitHouse } from '../../components/MapHouseLights'
import type { ScreenHouse } from '../housesInReach'

const matrixOf = (element: Element) => {
  const transform = getComputedStyle(element).transform
  return transform === 'none' ? new DOMMatrix() : new DOMMatrix(transform)
}

/**
 * Where each building with lights is on the screen right now, in pixels from the map's corner: its box in drawing
 * units through the drawing's fit and the camera, as they stand mid-move too.
 * @param houses The buildings with lights, in drawing units.
 * @param layer The layer that holds things in drawing units.
 * @param camera The camera layer over the whole map.
 */
export default function screenBoxes(
  houses: readonly MapLitHouse[],
  layer: Element,
  camera: Element
): ScreenHouse[] {
  const matrix = matrixOf(camera).multiply(matrixOf(layer))
  return houses.map(({ building, box }) => {
    const middle = matrix.transformPoint(new DOMPoint(box.x, box.y))
    return {
      building,
      box: {
        x: middle.x,
        y: middle.y,
        halfWidth: box.halfWidth * matrix.a,
        halfHeight: box.halfHeight * matrix.d,
      },
    }
  })
}
