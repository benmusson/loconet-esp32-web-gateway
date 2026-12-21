/* SPDX-License-Identifier: GPL-3.0-or-later */

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import type { ScreenFrame } from '../metrics/screenFrames.ts'

/**
 * Write chosen frames to a folder as numbered PNGs, with the first and last for comparison.
 * @param folder Where to write them.
 * @param frames Every frame captured.
 * @param chosen The indices of the frames worth looking at.
 */
export function saveFrames(
  folder: string,
  frames: ScreenFrame[],
  chosen: number[]
): string[] {
  if (!frames.length) return []
  mkdirSync(folder, { recursive: true })
  const indices = [...new Set([0, ...chosen, frames.length - 1])]
  return indices.map((index) => {
    const path = join(folder, `frame-${String(index).padStart(3, '0')}.png`)
    writeFileSync(path, frames[index].png)
    return path
  })
}
