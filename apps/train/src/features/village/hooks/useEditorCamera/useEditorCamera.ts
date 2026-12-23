/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useState } from 'react'

import type { MapPoint } from '../../../../utils/geometry'
import {
  type EditorCamera,
  fitCamera,
  type Size,
  startCamera,
  zoomBy,
} from '../../utils/editorCamera'
import type { EditorBarsCover } from '../../utils/villageEditorBars'

/** The editor's camera, with the ways the editor moves it. */
export interface EditorCameraState {
  camera: EditorCamera | null
  view: EditorCamera
  setCamera: (camera: EditorCamera) => void
  fit: () => void
  zoom: (factor: number) => void
}

interface Placed {
  camera: EditorCamera
  size: Size
  moved: boolean
}

const LOOK_ABOVE = 20
const MIDDLE = 1
const PHONE_SHARE = 0.5
const NO_CAMERA = { x: 0, y: 0, scale: 1 }

const sameSize = (a: Size, b: Size) =>
  a.width === b.width && a.height === b.height

/**
 * The editor's camera: on a building to open on, with room for its sheet; on a wide screen fitted to the whole plan,
 * as Fit gives; on a phone close enough for the snow to fill half the map's height. Until it is first moved, it
 * settles again whenever the map changes size, as it does while the page lays itself out.
 * @param size The map's size in pixels.
 * @param bars What covers the map.
 * @param wide Whether the editor has its side panel.
 * @param focus A building to open on, if any.
 */
export default function useEditorCamera(
  size: Size,
  bars: EditorBarsCover,
  wide: boolean,
  focus: MapPoint | null
): EditorCameraState {
  const [placed, setPlaced] = useState<Placed | null>(null)
  const covered = { top: bars.top, bottom: bars.bottom }
  const fitted = () => fitCamera(size, covered)
  const opening = () => {
    const look = focus && { x: focus.x, y: focus.y - LOOK_ABOVE }
    if (look) {
      return startCamera(size, look, {
        top: bars.top,
        bottom: bars.sheet[MIDDLE],
      })
    }
    return wide ? fitted() : startCamera(size, undefined, covered, PHONE_SHARE)
  }
  const measured = size.width > 0 && size.height > 0
  const settled = placed && (placed.moved || sameSize(placed.size, size))
  if (measured && !settled) {
    setPlaced({ camera: opening(), size, moved: false })
  }
  const view = placed?.camera ?? NO_CAMERA
  const move = (camera: EditorCamera) =>
    setPlaced({ camera, size, moved: true })
  return {
    camera: placed?.camera ?? null,
    view,
    setCamera: move,
    fit: () => move(fitted()),
    zoom: (factor) =>
      move(
        zoomBy(view, { x: size.width / 2, y: size.height / 2 }, factor, size)
      ),
  }
}
