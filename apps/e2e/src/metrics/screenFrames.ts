/* SPDX-License-Identifier: GPL-3.0-or-later */

import { PNG } from 'pngjs'

import { mean } from './stats.ts'

/** A frame the compositor produced, as a PNG. */
export interface ScreenFrame {
  png: Buffer
  timestamp: number
}

/** What the frames of a page change looked like. */
export interface PixelSummary {
  frames: number
  blankFrames: number[]
  flashFrames: number[]
}

interface Brightness {
  mean: number
  spread: number
}

const STEP = 4
const BAND = { top: 0.15, bottom: 0.85 }
const FLAT_SPREAD = 3
const DETAILED_SPREAD = 8
const FLASH_LUMINANCE = 40

function brightness(png: Buffer): Brightness {
  const image = PNG.sync.read(png)
  const values: number[] = []
  const top = Math.floor(image.height * BAND.top)
  const bottom = Math.floor(image.height * BAND.bottom)
  for (let y = top; y < bottom; y += STEP) {
    for (let x = 0; x < image.width; x += STEP) {
      const at = (y * image.width + x) * 4
      const [r, g, b] = image.data.subarray(at, at + 3)
      values.push(0.2126 * r + 0.7152 * g + 0.0722 * b)
    }
  }
  const average = mean(values)
  const variance = mean(values.map((value) => (value - average) ** 2))
  return { mean: average, spread: Math.sqrt(variance) }
}

/**
 * Look for frames a person would notice in a page change: a blank page between two pages with
 * content, and a flash: a frame much brighter or darker than anything between the page left and
 * the page reached.
 * Looks at the middle of the screen, clear of the top and bottom bars.
 * @param frames The frames from the tap until the page settled.
 */
export function pixelSummary(frames: ScreenFrame[]): PixelSummary {
  const measured = frames.map((frame) => brightness(frame.png))
  const first = measured[0]
  const last = measured.at(-1)
  if (!first || !last) return { frames: 0, blankFrames: [], flashFrames: [] }
  const detailed =
    first.spread > DETAILED_SPREAD && last.spread > DETAILED_SPREAD
  const indices = (keep: (frame: Brightness) => boolean) =>
    measured.flatMap((frame, index) => (keep(frame) ? [index] : []))
  return {
    frames: frames.length,
    blankFrames: detailed ? indices((frame) => frame.spread < FLAT_SPREAD) : [],
    flashFrames: indices(
      (frame) =>
        frame.mean < Math.min(first.mean, last.mean) - FLASH_LUMINANCE ||
        frame.mean > Math.max(first.mean, last.mean) + FLASH_LUMINANCE
    ),
  }
}
