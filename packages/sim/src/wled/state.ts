/* SPDX-License-Identifier: GPL-3.0-or-later */

/** One WLED segment as `/json/state` shows it. */
export interface WledSegment {
  id: number
  start: number
  stop: number
  len: number
  grp: number
  spc: number
  of: number
  on: boolean
  bri: number
  col: number[][]
  fx: number
  sx: number
  ix: number
}

/** The board's state as `/json/state` shows it. */
export interface WledState {
  on: boolean
  bri: number
  transition: number
  seg: WledSegment[]
}

type SegmentUpdate = Partial<Omit<WledSegment, 'len'>>

/** A state update as `/json/state` and `/ws` take it. */
export interface WledUpdate {
  on?: boolean
  bri?: number
  tt?: number
  transition?: number
  seg?: SegmentUpdate | SegmentUpdate[]
}

const BLACK = [0, 0, 0, 0]
const COLOR_SLOTS = 3
const DEFAULT_TRANSITION = 7

function newSegment(id: number, start: number, stop: number): WledSegment {
  return {
    id,
    start,
    stop,
    len: stop - start,
    grp: 1,
    spc: 0,
    of: 0,
    on: true,
    bri: 255,
    col: [[255, 160, 0, 0], BLACK, BLACK],
    fx: 0,
    sx: 128,
    ix: 128,
  }
}

/**
 * A board just switched on: one segment over every LED, as WLED 0.14 starts.
 * @param ledCount How many LEDs the board drives.
 */
export const createWledState = (ledCount: number): WledState => ({
  on: true,
  bri: 128,
  transition: DEFAULT_TRANSITION,
  seg: [newSegment(0, 0, ledCount)],
})

function withColors(current: number[][], colors: number[][]): number[][] {
  return Array.from({ length: COLOR_SLOTS }, (_, slot) => {
    const color = colors[slot]
    return color
      ? [0, 1, 2, 3].map((channel) => color[channel] ?? 0)
      : current[slot]
  })
}

function updated(
  segment: WledSegment,
  update: SegmentUpdate,
  ledCount: number
) {
  const start = Math.min(update.start ?? segment.start, ledCount)
  const stop = Math.min(update.stop ?? segment.stop, ledCount)
  return {
    ...segment,
    ...update,
    start,
    stop,
    len: stop - start,
    col: update.col ? withColors(segment.col, update.col) : segment.col,
  } as WledSegment
}

function renumber(state: WledState): void {
  state.seg.forEach((segment, id) => {
    segment.id = id
  })
}

function applySegment(
  state: WledState,
  update: SegmentUpdate,
  ledCount: number
) {
  const id = update.id ?? 0
  const existing = state.seg[id]
  const start = update.start ?? existing?.start ?? 0
  const stop = update.stop ?? existing?.stop ?? 0
  if (stop <= start) {
    if (existing && state.seg.length > 1) state.seg.splice(id, 1)
    renumber(state)
    return
  }
  if (existing) {
    state.seg[id] = updated(existing, update, ledCount)
    return
  }
  if (id !== state.seg.length) return
  state.seg.push(updated(newSegment(id, start, stop), update, ledCount))
}

/**
 * Apply an update as WLED 0.14 does: top-level switch, brightness and fade, and each segment by
 * id. A segment whose stop is at or before its start is deleted, unless it is the last one; an id
 * one past the last segment adds one.
 * @param state The board's state, changed in place.
 * @param update The update.
 * @param ledCount How many LEDs the board drives.
 */
export function applyWledUpdate(
  state: WledState,
  update: WledUpdate,
  ledCount: number
): void {
  if (typeof update.on === 'boolean') state.on = update.on
  if (typeof update.bri === 'number') state.bri = update.bri
  const transition = update.tt ?? update.transition
  if (typeof transition === 'number') state.transition = transition
  const segments = update.seg === undefined ? [] : [update.seg].flat()
  for (const segment of segments) applySegment(state, segment, ledCount)
}
