import { useEffect, useState } from 'react'

/**
 * Whether an element is on screen, at least partly.
 * @returns A ref callback for the element to watch, and whether it is in view.
 */
export default function useInView<T extends Element>(): [
  (element: T | null) => void,
  boolean,
] {
  const [element, setElement] = useState<T | null>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!element) return
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [setElement, inView]
}
