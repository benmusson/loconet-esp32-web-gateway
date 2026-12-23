/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type RefObject, useEffect, useRef } from 'react'

import { distance } from '../../../../utils/geometry'
import type { MapLitHouse } from '../../components/MapHouseLights'
import { FITTED } from '../../utils/cameraKeyframes'
import cameraPose from '../../utils/cameraPose'
import closerPose from '../../utils/closerPose'
import housesInReach, { type HouseInReach } from '../../utils/housesInReach'
import type { Insets } from '../../utils/mapCamera'
import moveCamera from '../../utils/moveCamera'
import screenBoxes from '../../utils/screenBoxes'

export interface HouseTapsInput {
  houses: MapLitHouse[]
  layer: RefObject<HTMLElement | null>
  camera: RefObject<HTMLElement | null>
  box: { width: number; height: number }
  insets: Insets
  closer: boolean
  reduced: boolean
  onSwitch: (building: number, on: boolean) => void
}

const REACH = 22
const MOST_PX_PER_UNIT = 2.4
const BACK_AFTER_MS = 15_000

function smallestGap(houses: readonly HouseInReach[]): number {
  let gap = Number.POSITIVE_INFINITY
  for (const [index, a] of houses.entries()) {
    for (const b of houses.slice(index + 1)) {
      gap = Math.min(gap, distance(a.box, b.box))
    }
  }
  return gap
}

/**
 * What a tap on the map does to the buildings with lights. A tap within 22 pt of one building switches it. When two
 * or more are that close, the camera moves in on the spot instead of guessing, so the next tap picks one; while the
 * camera follows the train, or is in as far as it goes, the nearest is switched. A tap away from every building, or
 * 15 s without a tap, takes the camera back out.
 * @param input The buildings, the layers that place them, the map's size and covered edges, whether the camera may
 * move in, whether to leave out motion, and what switches a building.
 * @returns What to call with a tap's spot, in pixels from the map's corner.
 */
export default function useHouseTaps({
  houses,
  layer,
  camera,
  box,
  insets,
  closer,
  reduced,
  onSwitch,
}: HouseTapsInput): (point: { x: number; y: number }) => void {
  const zoomed = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const back = () => {
    clearTimeout(timer.current)
    const element = camera.current
    if (!zoomed.current || !element) return
    zoomed.current = false
    moveCamera(element, FITTED, reduced)
  }
  const backLater = useRef(back)
  backLater.current = back

  useEffect(() => {
    if (!closer) {
      clearTimeout(timer.current)
      zoomed.current = false
    }
  }, [closer])
  useEffect(() => () => clearTimeout(timer.current), [])

  return (point) => {
    const drawing = layer.current
    const element = camera.current
    if (!drawing || !element) return
    const near = housesInReach(
      point,
      screenBoxes(houses, drawing, element),
      REACH
    )
    if (near.length === 0) {
      back()
      return
    }
    const from = cameraPose(element)
    const fit = new DOMMatrix(getComputedStyle(drawing).transform).a
    const most = MOST_PX_PER_UNIT / fit
    if (near.length === 1 || !closer || from.zoom >= most * 0.95) {
      const house = houses.find(({ building }) => building === near[0].building)
      if (house) onSwitch(house.building, !house.lit)
    } else {
      const center = {
        x: insets.left + (box.width - insets.left - insets.right) / 2,
        y: insets.top + (box.height - insets.top - insets.bottom) / 2,
      }
      const spacing = smallestGap(near)
      moveCamera(
        element,
        closerPose(from, { point, spacing, reach: REACH, center, most }),
        reduced
      )
      zoomed.current = true
    }
    if (!zoomed.current) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => backLater.current(), BACK_AFTER_MS)
  }
}
