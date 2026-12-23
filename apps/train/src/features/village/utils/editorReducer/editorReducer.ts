/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../../utils/geometry'
import type { EditorTool } from '../../components/EditorToolbar'
import type { AddSection } from '../addChoices'
import type { LayoutPick } from '../layoutHit'

/** The sheet's lowest height, which picking something first drops it to. */
export const SHEET_SMALL = 0

/** The sheet's middle height, which it opens at on a building. */
export const SHEET_MIDDLE = 1

/** What the layout editor shows besides the layout: what is picked, the open tool and the sheet. */
export interface EditorState {
  picked: LayoutPick | null
  named: number | null
  tool: EditorTool | null
  section: AddSection
  wholeTrack: boolean
  detent: number
  stroke: MapPoint[] | null
}

/** A change to what the layout editor shows. */
export type EditorAction =
  | { type: 'pick'; picked: LayoutPick | null }
  | { type: 'toolbar'; tool: EditorTool | null }
  | { type: 'tool'; tool: EditorTool | null }
  | { type: 'named'; id: number }
  | { type: 'section'; section: AddSection }
  | { type: 'wholeTrack'; wholeTrack: boolean }
  | { type: 'detent'; detent: number }
  | { type: 'stroke'; stroke: MapPoint[] }
  | { type: 'drawn' }

/**
 * The layout editor as it opens: on a building with the sheet at middle height, or on nothing with it low.
 * @param opened The building to open on, if any.
 */
export function openEditor(opened: number | null): EditorState {
  return {
    picked: opened === null ? null : { kind: 'building', id: opened },
    named: null,
    tool: null,
    section: 'piece',
    wholeTrack: false,
    detent: opened === null ? SHEET_SMALL : SHEET_MIDDLE,
    stroke: null,
  }
}

function pick(state: EditorState, picked: LayoutPick | null): EditorState {
  return {
    ...state,
    detent: picked && !state.picked ? SHEET_SMALL : state.detent,
    picked,
    named: null,
    wholeTrack: false,
    tool: picked ? null : state.tool,
  }
}

/**
 * What the layout editor shows after a change: picking something closes the open tool, drops the sheet low when
 * nothing was picked and forgets a new building's name and the whole track; a tool chosen from the toolbar drops what
 * was picked; a finished stroke closes the drawing tool.
 * @param state What the editor shows.
 * @param action The change.
 */
export default function editorReducer(
  state: EditorState,
  action: EditorAction
): EditorState {
  switch (action.type) {
    case 'pick':
      return pick(state, action.picked)
    case 'toolbar':
      return { ...state, tool: action.tool, picked: null }
    case 'tool':
      return { ...state, tool: action.tool }
    case 'named':
      return { ...state, named: action.id }
    case 'section':
      return { ...state, section: action.section }
    case 'wholeTrack':
      return { ...state, wholeTrack: action.wholeTrack }
    case 'detent':
      return { ...state, detent: action.detent }
    case 'stroke':
      return { ...state, stroke: action.stroke }
    case 'drawn':
      return { ...state, stroke: null, tool: null }
  }
}
