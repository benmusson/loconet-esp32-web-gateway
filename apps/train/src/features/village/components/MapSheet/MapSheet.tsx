/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, Tray } from '@loconet-web-gateway/ui'
import { createContext, type ReactNode, useContext } from 'react'
import { createPortal } from 'react-dom'

import Groups from '../../../../components/Groups'
import './mapSheet.css'

export interface MapSheetProps {
  title: string
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onDone: () => void
  children: ReactNode
}

/** The side panel beside a wide editor's map, where map sheets go instead of over the map; null on a phone. */
export const MapPanel = createContext<HTMLElement | null>(null)

/**
 * The sheet below the layout editor's map that keeps the map in reach: a title with Done beside it, then the groups
 * of what the picked thing offers. Beside a wide editor's map, the same in its side panel instead.
 */
export default function MapSheet({
  title,
  detents,
  detent,
  container,
  onDetentChange,
  onDone,
  children,
}: MapSheetProps) {
  const panel = useContext(MapPanel)
  const head = (
    <div className="map-sheet-head">
      <h2 className="map-sheet-title">{title}</h2>
      <Button variant="ghost" size="sm" onClick={onDone}>
        Done
      </Button>
    </div>
  )
  if (panel) {
    return createPortal(
      <section className="map-panel-sheet" aria-label={title}>
        {head}
        <Groups className="map-sheet-groups">{children}</Groups>
      </section>,
      panel
    )
  }
  return (
    <Tray
      label={title}
      detents={detents}
      detent={detent}
      onDetentChange={onDetentChange}
      container={container}
      className="map-sheet"
    >
      {head}
      <Groups className="map-sheet-groups">{children}</Groups>
    </Tray>
  )
}
