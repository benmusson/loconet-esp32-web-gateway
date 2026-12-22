/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type RefObject, useLayoutEffect, useState } from 'react'

import type { Rect } from '../../utils/mapCamera'
import type { TrackGeometry } from '../../utils/trackPoint'

const MARGIN = 6

/**
 * The part of the map that must stay in view, measured from the drawing: everything in the
 * group, with a little room around it. The whole drawing until it is measured.
 * @param group The SVG group holding the track, the buildings and their names.
 * @param geometry The drawing's size.
 * @param key Changes when what the group draws changes, such as the zones or the track.
 */
export default function useMapFocus(
  group: RefObject<SVGGElement | null>,
  geometry: TrackGeometry,
  key: string
): Rect {
  const whole = { x: 0, y: 0, width: geometry.width, height: geometry.height }
  const [focus, setFocus] = useState<Rect>(whole)
  useLayoutEffect(() => {
    const element = group.current
    if (!element || !key) return
    const box = element.getBBox()
    setFocus({
      x: box.x - MARGIN,
      y: box.y - MARGIN,
      width: box.width + MARGIN * 2,
      height: box.height + MARGIN * 2,
    })
  }, [group, key])
  return focus
}
