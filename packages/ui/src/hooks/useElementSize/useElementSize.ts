/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useCallback, useRef, useState } from 'react'

export interface ElementSize {
  width: number
  height: number
}

/**
 * An element's border-box size, kept current as it changes.
 * @returns A ref callback for the element to measure, and its size (zero until measured).
 */
export default function useElementSize<T extends Element>(): [
  (element: T | null) => void,
  ElementSize,
] {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 })
  const observer = useRef<ResizeObserver | null>(null)
  const watch = useCallback((element: T | null) => {
    observer.current?.disconnect()
    observer.current = null
    if (!element) return
    const measure = () => {
      const box = element.getBoundingClientRect()
      setSize((last) =>
        last.width === box.width && last.height === box.height
          ? last
          : { width: box.width, height: box.height }
      )
    }
    measure()
    observer.current = new ResizeObserver(measure)
    observer.current.observe(element)
  }, [])
  return [watch, size]
}
