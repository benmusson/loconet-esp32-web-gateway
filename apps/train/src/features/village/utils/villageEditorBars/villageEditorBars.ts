/* SPDX-License-Identifier: GPL-3.0-or-later */

/** How much of the editor its bars and its building sheet cover, in pixels. */
export interface EditorBarsCover {
  top: number
  bottom: number
  sheet: number[]
}

const TOP_BAR = 96
const BOTTOM_BAR = 76
const SHEET_SMALL = 300
const SHEET_MIDDLE_SHARE = 0.6
const SHEET_FULL_SHARE = 0.9

/**
 * How much of the editor's height the top bar with its tabs, the bottom bar and a sheet at each of its heights
 * cover: small with the name and the first styles, middle, and full with every field.
 * @param safe The screen's safe area.
 * @param height The editor's height.
 */
export default function villageEditorBars(
  safe: { top: number; bottom: number },
  height: number
): EditorBarsCover {
  const small = safe.bottom + SHEET_SMALL
  const middle = Math.max(small + 1, Math.round(height * SHEET_MIDDLE_SHARE))
  const full = Math.max(middle + 1, Math.round(height * SHEET_FULL_SHARE))
  return {
    top: safe.top + TOP_BAR,
    bottom: safe.bottom + BOTTOM_BAR,
    sheet: [small, middle, full],
  }
}
