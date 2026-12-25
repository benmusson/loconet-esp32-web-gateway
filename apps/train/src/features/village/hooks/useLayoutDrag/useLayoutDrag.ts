/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'
import { useState } from 'react'

import type { MapPoint } from '../../../../utils/geometry'
import chainPieces from '../../../track/utils/chainPieces'
import fitPieces from '../../../track/utils/fitPieces'
import joinedGroup from '../../../track/utils/joinedGroup'
import loopArea from '../../../track/utils/loopArea'
import type { AddItem } from '../../utils/addChoices'
import dragLayout from '../../utils/dragLayout'
import { type EditorCamera, toWorld } from '../../utils/editorCamera'
import groundSpot from '../../utils/groundSpot'
import type { LayoutHit, LayoutPick } from '../../utils/layoutHit'
import placeable from '../../utils/placeable'
import { sceneryPlaceable } from '../../utils/sceneryOnTrack'
import type { TrackGeometry } from '../../utils/trackPoint'
import withAdded from '../../utils/withAdded'
import type { LayoutHistory } from '../useLayoutHistory'

/** What moving things on the layout needs: the layout, what is picked, how a drag of it moves, and what to call. */
export interface LayoutDragInput {
  history: LayoutHistory
  picked: LayoutPick | null
  wholeTrack: boolean
  reach: number
  say: (text: string) => void
}

/** Things moving on the layout: how it looks meanwhile, and what moves it. */
export interface LayoutDrag {
  preview: VillageConfig | null
  pickOf: (hit: LayoutHit) => LayoutPick
  move: (
    hit: LayoutHit,
    from: MapPoint,
    to: MapPoint,
    last: boolean,
    geometry: TrackGeometry
  ) => void
  drawn: (stroke: MapPoint[], geometry: TrackGeometry) => boolean
  carry: (
    item: AddItem,
    point: MapPoint,
    last: boolean,
    element: HTMLElement | null,
    camera: EditorCamera,
    add: (item: AddItem, at: MapPoint) => void
  ) => void
}

function blocked(
  layout: VillageConfig,
  hit: LayoutHit,
  geometry: TrackGeometry
): string | null {
  if (hit.kind === 'building') {
    const building = layout.buildings.find(({ id }) => id === hit.id)
    return building && !placeable(building, geometry)
      ? 'Buildings can’t stand on the track.'
      : null
  }
  if (hit.kind === 'scenery') {
    const piece = layout.scenery[hit.index]
    return piece && !sceneryPlaceable(piece, geometry)
      ? 'Scenery can’t stand on the track.'
      : null
  }
  return null
}

/**
 * Moving things on the layout: what a drag moves shows where it goes as it goes and is saved as one change when let
 * go, unless a building or piece of scenery is let go on the track. A drawn loop becomes joined pieces in place of the
 * track, and something carried in from the things to add shows where it would go and goes down where it is let go.
 * @param input The layout, what is picked, whether a piece drags the whole track joined to it, how near a free end
 * snaps, and how to tell the user why a move was refused.
 */
export default function useLayoutDrag({
  history,
  picked,
  wholeTrack,
  reach,
  say,
}: LayoutDragInput): LayoutDrag {
  const [preview, setPreview] = useState<VillageConfig | null>(null)
  const layout = history.value
  const pickOf = (hit: LayoutHit): LayoutPick =>
    hit.kind === 'node' || hit.kind === 'turn'
      ? { kind: 'piece', index: hit.index }
      : hit

  return {
    preview,
    pickOf,
    move: (hit, from, to, last, geometry) => {
      if (!layout) return
      const whole =
        hit.kind === 'piece' &&
        wholeTrack &&
        picked?.kind === 'piece' &&
        picked.index === hit.index
      const group = whole ? joinedGroup(layout.track.pieces, hit.index) : null
      const next = dragLayout(layout, { hit, from, to, group, last, reach })
      if (!last) return setPreview(next)
      setPreview(null)
      const refusal = blocked(next, hit, geometry)
      if (refusal) say(refusal)
      else history.change(next)
    },
    drawn: (stroke, geometry) => {
      if (!layout) return false
      const sameWay =
        Math.sign(loopArea(stroke)) === Math.sign(loopArea(geometry.points))
      const fitted = fitPieces(sameWay ? stroke : [...stroke].reverse())
      if (!fitted) return false
      history.change({
        ...layout,
        track: { ...layout.track, pieces: chainPieces(fitted) },
      })
      return true
    },
    carry: (item, point, last, element, camera, add) => {
      const rect = element?.getBoundingClientRect()
      const inside =
        rect !== undefined &&
        point.x >= rect.left &&
        point.x <= rect.right &&
        point.y >= rect.top &&
        point.y <= rect.bottom
      const at =
        rect &&
        groundSpot(
          toWorld(camera, { x: point.x - rect.left, y: point.y - rect.top })
        )
      if (last) {
        setPreview(null)
        if (inside && at) add(item, at)
        return
      }
      setPreview(
        inside && at && layout ? withAdded(layout, item, at, reach) : null
      )
    },
  }
}
