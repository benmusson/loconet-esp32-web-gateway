/* SPDX-License-Identifier: GPL-3.0-or-later */
import useIntersection from '../useIntersection'

/**
 * Whether the page has scrolled past an element, so it is above the top of the viewport or hidden
 * under the bars pinned there.
 * @param pinnedHeight How much of the top of the viewport pinned bars cover, in pixels.
 * @returns A ref callback for the element to watch, and whether it is scrolled past.
 */
export default function useScrolledPast<T extends Element>(
  pinnedHeight = 0
): [(element: T | null) => void, boolean] {
  const [watch, entry] = useIntersection<T>(`-${pinnedHeight}px 0px 0px 0px`)
  const past =
    entry !== null &&
    !entry.isIntersecting &&
    entry.boundingClientRect.top < pinnedHeight
  return [watch, past]
}
