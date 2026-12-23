/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import editorReducer, {
  type EditorState,
  openEditor,
  SHEET_MIDDLE,
  SHEET_SMALL,
} from '../../../../../src/features/village/utils/editorReducer'

const building = { kind: 'building', id: 4 } as const
const scenery = { kind: 'scenery', index: 2 } as const

describe('editorReducer', () => {
  it('opens on a building with the sheet at middle height, or on nothing with it low', () => {
    expect(openEditor(4)).toMatchObject({
      picked: building,
      detent: SHEET_MIDDLE,
    })
    expect(openEditor(null)).toMatchObject({
      picked: null,
      detent: SHEET_SMALL,
    })
  })

  it('drops the sheet low and closes the tool when something is first picked', () => {
    const state: EditorState = {
      ...openEditor(null),
      detent: 2,
      tool: 'add',
      named: 7,
      wholeTrack: true,
    }
    expect(editorReducer(state, { type: 'pick', picked: scenery })).toEqual({
      ...state,
      picked: scenery,
      detent: SHEET_SMALL,
      tool: null,
      named: null,
      wholeTrack: false,
    })
  })

  it('keeps the sheet height when picking something else, and the tool when picking nothing', () => {
    const state: EditorState = { ...openEditor(4), detent: 2 }
    expect(editorReducer(state, { type: 'pick', picked: scenery }).detent).toBe(
      2
    )
    const tooled: EditorState = { ...openEditor(null), tool: 'json' }
    expect(editorReducer(tooled, { type: 'pick', picked: null }).tool).toBe(
      'json'
    )
  })

  it('drops what was picked for a tool from the toolbar, but not for one opened elsewhere', () => {
    const state = openEditor(4)
    expect(editorReducer(state, { type: 'toolbar', tool: 'draw' })).toEqual({
      ...state,
      tool: 'draw',
      picked: null,
    })
    expect(editorReducer(state, { type: 'tool', tool: 'json' })).toEqual({
      ...state,
      tool: 'json',
    })
  })

  it('closes the drawing tool when the stroke is finished', () => {
    const drawing = editorReducer(
      { ...openEditor(null), tool: 'draw' },
      { type: 'stroke', stroke: [{ x: 1, y: 2 }] }
    )
    expect(drawing.stroke).toEqual([{ x: 1, y: 2 }])
    expect(editorReducer(drawing, { type: 'drawn' })).toMatchObject({
      stroke: null,
      tool: null,
    })
  })
})
