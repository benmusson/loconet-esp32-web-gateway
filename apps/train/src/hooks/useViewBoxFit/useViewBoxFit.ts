/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type RefObject, useLayoutEffect } from 'react'

import type { TrackGeometry } from '../../utils/trackPoint'

/**
 * Keep an HTML layer lined up with an SVG drawing, so things placed on it in the drawing's own
 * units land where the drawing has them: scaled and centred the way the SVG fits its viewBox.
 * Written straight to the layer's style when the drawing changes size, without re-rendering.
 * @param drawing The SVG element.
 * @param layer The HTML layer, as wide and tall as the viewBox in pixels, with its origin top left.
 * @param geometry The drawing's size in its own units.
 */
export default function useViewBoxFit(
  drawing: RefObject<SVGSVGElement | null>,
  layer: RefObject<HTMLElement | null>,
  { width, height }: TrackGeometry
): void {
  useLayoutEffect(() => {
    const svg = drawing.current
    if (!svg) return
    const fit = () => {
      const box = svg.getBoundingClientRect()
      const scale = Math.min(box.width / width, box.height / height)
      const left = (box.width - width * scale) / 2
      const top = (box.height - height * scale) / 2
      if (layer.current) {
        layer.current.style.transform = `translate(${left}px, ${top}px) scale(${scale})`
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [drawing, layer, width, height])
}
