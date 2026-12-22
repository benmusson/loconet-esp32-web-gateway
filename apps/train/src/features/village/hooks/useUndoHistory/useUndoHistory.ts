/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef, useState } from 'react'

/** Earlier values to go back to, one change at a time. */
export interface UndoHistory<T> {
  canUndo: boolean
  remember: (previous: T, group?: number | null) => void
  undo: () => T | undefined
}

const HISTORY = 50

/**
 * The values a list had before each change made in this visit, so the changes can be taken back one at a time, the
 * latest first. Changes in one group in a row, such as typing in one name, count as one.
 */
export default function useUndoHistory<T>(): UndoHistory<T> {
  const [history, setHistory] = useState<T[]>([])
  const group = useRef<number | null>(null)
  return {
    canUndo: history.length > 0,
    remember: (previous, next = null) => {
      if (next === null || group.current !== next) {
        setHistory((past) => [...past.slice(-HISTORY + 1), previous])
      }
      group.current = next
    },
    undo: () => {
      const previous = history.at(-1)
      group.current = null
      setHistory(history.slice(0, -1))
      return previous
    },
  }
}
