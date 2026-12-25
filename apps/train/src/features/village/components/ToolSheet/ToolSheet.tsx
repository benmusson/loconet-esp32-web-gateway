/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'
import { Icon, List, NavigationRow } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import type { MapPoint } from '../../../../utils/geometry'
import type { AddItem, AddSection } from '../../utils/addChoices'
import AddPalette from '../AddPalette'
import type { EditorTool } from '../EditorToolbar'
import JsonSheet from '../JsonSheet'
import MapSheet from '../MapSheet'

export interface ToolSheetProps {
  tool: EditorTool | null
  wide: boolean
  layout: VillageConfig
  learn: ReactNode
  section: AddSection
  sheet: {
    detents: number[]
    detent: number
    container: HTMLElement | null
    onDetentChange: (detent: number) => void
  }
  onSection: (section: AddSection) => void
  onAdd: (item: AddItem) => void
  onCarry: (item: AddItem, point: MapPoint, last: boolean) => void
  onApply: (layout: VillageConfig) => void
  onJson: () => void
  onClose: () => void
}

/**
 * The sheet of the editor's open tool: learning the sections, the layout as JSON, or the things to add, which a wide
 * screen's panel shows whenever nothing else is open, with the way to the JSON below them. Nothing for Draw, which
 * works on the map alone.
 */
export default function ToolSheet({
  tool,
  wide,
  layout,
  learn,
  section,
  sheet,
  onSection,
  onAdd,
  onCarry,
  onApply,
  onJson,
  onClose,
}: ToolSheetProps) {
  if (tool === 'learn') return learn
  if (tool === 'json') {
    return (
      <JsonSheet
        {...sheet}
        layout={layout}
        onApply={onApply}
        onDone={onClose}
      />
    )
  }
  if (tool !== 'add' && !wide) return null
  return (
    <MapSheet title="Add" {...sheet} onDone={onClose}>
      <AddPalette
        section={section}
        onSection={onSection}
        onAdd={onAdd}
        onCarry={onCarry}
      />
      {wide && (
        <List>
          <NavigationRow
            leading={<Icon name="braces" size={20} />}
            label="Layout as JSON"
            detail="Copy it out, or paste one in"
            onClick={onJson}
          />
        </List>
      )}
    </MapSheet>
  )
}
