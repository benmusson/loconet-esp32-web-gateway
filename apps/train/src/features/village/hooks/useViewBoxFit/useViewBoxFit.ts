/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type RefObject, useLayoutEffect } from 'react'

import type { Rect } from '../../utils/mapCamera'

/**
 * Keep an HTML layer lined up with an SVG drawing, so things placed on it in the drawing's own
 * units land where the drawing has them: scaled and centred the way the SVG fits its viewBox.
 * Measured without transforms, so a camera moving both together does not throw it off. Written
 * straight to the layer's style when the drawing changes size, without re-rendering.
 * @param drawing The SVG element.
 * @param layer The HTML layer, sized in the drawing's units, with its origin at the drawing's.
 * @param viewBox The part of the drawing the SVG shows, in drawing units.
 */
export default function useViewBoxFit(
  drawing: RefObject<SVGSVGElement | null>,
  layer: RefObject<HTMLElement | null>,
  { x, y, width, height }: Rect
): void {
  useLayoutEffect(() => {
    const svg = drawing.current
    if (!svg) return
    const fit = () => {
      const box = {
        width: svg.parentElement?.clientWidth ?? 0,
        height: svg.parentElement?.clientHeight ?? 0,
      }
      const scale = Math.min(box.width / width, box.height / height)
      const left = (box.width - width * scale) / 2 - x * scale
      const top = (box.height - height * scale) / 2 - y * scale
      if (layer.current) {
        layer.current.style.transform = `translate(${left}px, ${top}px) scale(${scale})`
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [drawing, layer, x, y, width, height])
}
