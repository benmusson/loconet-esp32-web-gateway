/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ElementSize, useElementSize } from '@loconet-web-gateway/ui'
import { type RefObject, useCallback, useRef, useState } from 'react'

/** The layout editor's elements: its root for sheets, the wide screen's panel, and the measured map canvas. */
export interface EditorFrame {
  root: HTMLDivElement | null
  setRoot: (element: HTMLDivElement | null) => void
  panel: HTMLElement | null
  setPanel: (element: HTMLElement | null) => void
  target: RefObject<HTMLDivElement | null>
  frame: (element: HTMLDivElement | null) => void
  size: ElementSize
}

/**
 * The elements the layout editor lays itself out in: the root sheets open in, the panel beside the map on a wide
 * screen, and the map canvas, which gestures land on and whose size is kept.
 */
export default function useEditorFrame(): EditorFrame {
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  const [panel, setPanel] = useState<HTMLElement | null>(null)
  const target = useRef<HTMLDivElement | null>(null)
  const [measure, size] = useElementSize<HTMLDivElement>()
  const frame = useCallback(
    (element: HTMLDivElement | null) => {
      target.current = element
      measure(element)
    },
    [measure]
  )
  return { root, setRoot, panel, setPanel, target, frame, size }
}
