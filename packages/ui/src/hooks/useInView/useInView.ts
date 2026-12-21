/* SPDX-License-Identifier: GPL-3.0-or-later */
import useIntersection from '../useIntersection'

/**
 * Whether an element is on screen, at least partly.
 * @returns A ref callback for the element to watch, and whether it is in view.
 */
export default function useInView<T extends Element>(): [
  (element: T | null) => void,
  boolean,
] {
  const [watch, entry] = useIntersection<T>()
  return [watch, entry?.isIntersecting ?? false]
}
