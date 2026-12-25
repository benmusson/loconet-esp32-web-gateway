/* SPDX-License-Identifier: GPL-3.0-or-later */

/** How much of the editor's map the screen's edge and its sheet cover, in pixels. */
export interface EditorBarsCover {
  top: number
  bottom: number
  sheet: number[]
}

const SHEET_SMALL = 300
const SHEET_MIDDLE_SHARE = 0.6
const SHEET_FULL_SHARE = 0.9

/**
 * How much of the editor's map, which sits below its toolbar, the safe area at the bottom and a sheet at each of its
 * heights cover: small, middle and full.
 * @param safe The screen's safe area.
 * @param height The map's height.
 */
export default function villageEditorBars(
  safe: { top: number; bottom: number },
  height: number
): EditorBarsCover {
  const small = safe.bottom + SHEET_SMALL
  const middle = Math.max(small + 1, Math.round(height * SHEET_MIDDLE_SHARE))
  const full = Math.max(middle + 1, Math.round(height * SHEET_FULL_SHARE))
  return { top: 0, bottom: safe.bottom, sheet: [small, middle, full] }
}
