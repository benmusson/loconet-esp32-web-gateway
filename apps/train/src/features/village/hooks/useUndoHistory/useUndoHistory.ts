/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef, useState } from 'react'

/** Earlier values to go back to and later ones to go forward to again, one change at a time. */
export interface UndoHistory<T> {
  canUndo: boolean
  canRedo: boolean
  remember: (previous: T, group?: number | null) => void
  undo: (current: T) => T | undefined
  redo: (current: T) => T | undefined
}

const HISTORY = 50

interface Stacks<T> {
  past: T[]
  future: T[]
}

/**
 * The values before each change made in this visit, so the changes can be taken back one at a time, the latest
 * first, and made again until something new changes. Changes in one group in a row, such as typing in one name, count
 * as one.
 */
export default function useUndoHistory<T>(): UndoHistory<T> {
  const [stacks, setStacks] = useState<Stacks<T>>({ past: [], future: [] })
  const group = useRef<number | null>(null)
  return {
    canUndo: stacks.past.length > 0,
    canRedo: stacks.future.length > 0,
    remember: (previous, next = null) => {
      const grouped = next !== null && group.current === next
      group.current = next
      if (grouped) return
      setStacks(({ past }) => ({
        past: [...past.slice(-HISTORY + 1), previous],
        future: [],
      }))
    },
    undo: (current) => {
      group.current = null
      const previous = stacks.past.at(-1)
      if (previous === undefined) return undefined
      setStacks({
        past: stacks.past.slice(0, -1),
        future: [...stacks.future, current],
      })
      return previous
    },
    redo: (current) => {
      group.current = null
      const next = stacks.future.at(-1)
      if (next === undefined) return undefined
      setStacks({
        past: [...stacks.past, current],
        future: stacks.future.slice(0, -1),
      })
      return next
    },
  }
}
