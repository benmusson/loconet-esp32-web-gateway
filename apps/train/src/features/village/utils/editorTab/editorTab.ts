/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode, RefObject } from 'react'

import type { Carried } from '../../hooks/useEditorGestures'
import type { VillageDraft } from '../../hooks/useVillageDraft'
import type { EditorCamera, Size } from '../editorCamera'
import type { TrackGeometry } from '../trackPoint'
import type { EditorBarsCover } from '../villageEditorBars'

/** Taking back the tab's last change, and whether there is one. */
export interface EditorUndo {
  canUndo: boolean
  onUndo: () => void
}

/** What the layout editor gives each of its tabs: the shared map, its camera and the village being edited. */
export interface EditorTabInput {
  active: boolean
  target: RefObject<HTMLDivElement | null>
  container: HTMLElement | null
  size: Size
  bars: EditorBarsCover
  camera: EditorCamera
  draft: VillageDraft
  geometry: TrackGeometry
  onCamera: (camera: EditorCamera) => void
  say: (text: string) => void
}

/**
 * What a tab of the layout editor shows: the building picked and the one being carried, what it draws over the map,
 * whether the track stands back behind what it draws, what it offers along the bottom and its sheet, and how much of
 * the bottom those cover.
 */
export interface EditorTab {
  selected: number | null
  carried: Carried | null
  hiddenScenery: number | null
  dimTrack: boolean
  undo: EditorUndo | null
  covered: number
  overlay: ReactNode
  tools: ReactNode
  sheet: ReactNode
}
