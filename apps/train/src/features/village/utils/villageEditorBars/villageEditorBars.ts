/* SPDX-License-Identifier: GPL-3.0-or-later */

/** How much of the editor its bars and its building sheet cover, in pixels. */
export interface EditorBarsCover {
  top: number
  bottom: number
  sheet: number[]
}

const TOP_BAR = 52
const BOTTOM_BAR = 76
const SHEET_SMALL = 72
const SHEET_LARGE_SHARE = 0.72

/**
 * How much of the editor's height the top bar, the bottom bar and the building sheet at each of its heights cover:
 * small with the building's name and Done, large with all its fields.
 * @param safe The screen's safe area.
 * @param height The editor's height.
 */
export default function villageEditorBars(
  safe: { top: number; bottom: number },
  height: number
): EditorBarsCover {
  return {
    top: safe.top + TOP_BAR,
    bottom: safe.bottom + BOTTOM_BAR,
    sheet: [
      safe.bottom + SHEET_SMALL,
      Math.max(
        safe.bottom + SHEET_SMALL + 1,
        Math.round(height * SHEET_LARGE_SHARE)
      ),
    ],
  }
}
