/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useState } from 'react'

import {
  type EditorCamera,
  fitCamera,
  type Size,
  startCamera,
  zoomBy,
} from '../../utils/editorCamera'
import type { EditorBarsCover } from '../../utils/villageEditorBars'
import type { MapPoint } from '../../utils/villagePlan'

/** The editor's camera, with the ways the editor moves it. */
export interface EditorCameraState {
  camera: EditorCamera | null
  view: EditorCamera
  setCamera: (camera: EditorCamera) => void
  fit: () => void
  zoom: (factor: number) => void
}

const LOOK_ABOVE = 20
const MIDDLE = 1
const PHONE_SHARE = 0.5
const NO_CAMERA = { x: 0, y: 0, scale: 1 }

/**
 * The editor's camera, set once the map has a size: on a building to open on, with room for its sheet; on a wide
 * screen with the whole plan in view; on a phone close enough for the snow to fill half the map's height.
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
  const [camera, setCamera] = useState<EditorCamera | null>(null)
  const covered = { top: bars.top, bottom: bars.bottom }
  const fitted = () => fitCamera(size, covered)
  if (camera === null && size.width > 0 && size.height > 0) {
    const look = focus && { x: focus.x, y: focus.y - LOOK_ABOVE }
    setCamera(
      look
        ? startCamera(size, look, { top: bars.top, bottom: bars.sheet[MIDDLE] })
        : wide
          ? fitted()
          : startCamera(size, undefined, covered, PHONE_SHARE)
    )
  }
  const view = camera ?? NO_CAMERA
  return {
    camera,
    view,
    setCamera,
    fit: () => setCamera(fitted()),
    zoom: (factor) =>
      setCamera(
        zoomBy(view, { x: size.width / 2, y: size.height / 2 }, factor, size)
      ),
  }
}
