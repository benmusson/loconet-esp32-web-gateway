/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

/**
 * The latest IntersectionObserver entry for an element, against the viewport.
 * @param rootMargin Grows or shrinks the viewport before checking, as CSS margin.
 * @returns A ref callback for the element to watch, and its latest entry, or null before the first.
 */
export default function useIntersection<T extends Element>(
  rootMargin?: string
): [(element: T | null) => void, IntersectionObserverEntry | null] {
  const [element, setElement] = useState<T | null>(null)
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null)
  useEffect(() => {
    if (!element) return
    const observer = new IntersectionObserver(([latest]) => setEntry(latest), {
      rootMargin,
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element, rootMargin])
  return [setElement, entry]
}
