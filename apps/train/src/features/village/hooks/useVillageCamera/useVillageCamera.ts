/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import {
  type ElementSize,
  REDUCED_MOTION_QUERY,
  useElementSize,
  useInView,
  useMediaQuery,
} from '@loconet-web-gateway/ui'
import { type RefObject, useCallback, useMemo, useRef } from 'react'

import type { LabelPart } from '../../components/MapLabels'
import cameraRig, { type CameraRig } from '../../utils/cameraRig'
import mapCamera, { type Insets, type Rect } from '../../utils/mapCamera'
import type { ZoneLayout } from '../../utils/placeZones'
import trackFocus, { unionRect } from '../../utils/trackFocus'
import type { TrackGeometry } from '../../utils/trackPoint'
import useMapCamera from '../useMapCamera'
import useMapFocus from '../useMapFocus'
import usePageVisible from '../usePageVisible'
import useViewBoxFit from '../useViewBoxFit'

const SMALL_SCREEN = '(max-width: 699px)'
const HIGH_ON_SMALL_SCREEN = 0.3
const CENTRED = 0.5

/** Where the village map is drawn and how its camera moves. */
export interface VillageCameraInput {
  geometry: TrackGeometry
  zones: readonly ZoneLayout[]
  config: TrainConfig
  insets: Insets
  follow: boolean
}

/** The village map's camera: the elements it moves, what it shows, and whether it moves at all. */
export interface VillageCamera {
  frame: (element: HTMLElement | null) => void
  drawing: RefObject<SVGSVGElement | null>
  camera: RefObject<HTMLDivElement | null>
  layer: RefObject<HTMLDivElement | null>
  labels: RefObject<LabelPart[]>
  focusGroup: RefObject<SVGGElement | null>
  box: ElementSize
  view: Rect
  rig: CameraRig | null
  overview: boolean
  active: boolean
  reduced: boolean
}

/**
 * The village map's camera: the whole layout framed round the track, its stations and their signs, high on a small
 * screen, and while the train is followed the view moves in and rides along with it. It holds still while the map is
 * off screen or the page is hidden, and shows the overview when motion is reduced.
 * @param input The track, the zones as laid out, the settings, the room the screen's bars take, and whether to follow
 * the train.
 */
export default function useVillageCamera({
  geometry,
  zones,
  config,
  insets,
  follow,
}: VillageCameraInput): VillageCamera {
  const small = useMediaQuery(SMALL_SCREEN)
  const drawing = useRef<SVGSVGElement>(null)
  const camera = useRef<HTMLDivElement>(null)
  const labels = useRef<LabelPart[]>([])
  const layer = useRef<HTMLDivElement>(null)
  const focusGroup = useRef<SVGGElement>(null)
  const [watch, inView] = useInView<HTMLElement>()
  const [measure, box] = useElementSize<HTMLElement>()
  const frame = useCallback(
    (element: HTMLElement | null) => {
      watch(element)
      measure(element)
    },
    [watch, measure]
  )
  const visible = usePageVisible()
  const active = inView && visible
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const measured = useMapFocus(
    focusGroup,
    geometry,
    `${geometry.length}|${config.zones.map((zone) => `${zone.name}${zone.station}`).join('|')}`
  )
  const focus = useMemo(
    () => unionRect(measured, trackFocus(geometry, zones)),
    [measured, geometry, zones]
  )
  const view =
    box.width > 0 && box.height > 0
      ? mapCamera(box, insets, focus, small ? HIGH_ON_SMALL_SCREEN : CENTRED)
      : { x: 0, y: 0, width: geometry.width, height: geometry.height }
  useViewBoxFit(drawing, layer, view)
  const rigText = JSON.stringify(
    box.width > 0 ? cameraRig(box, insets, focus, view) : null
  )
  const rig = useMemo<CameraRig | null>(() => JSON.parse(rigText), [rigText])
  useMapCamera({
    element: camera,
    labels,
    rig,
    follow,
    config,
    geometry,
    reduced,
    active,
  })
  return {
    frame,
    drawing,
    camera,
    layer,
    labels,
    focusGroup,
    box,
    view,
    rig,
    overview: rig !== null && (reduced || !follow),
    active,
    reduced,
  }
}
