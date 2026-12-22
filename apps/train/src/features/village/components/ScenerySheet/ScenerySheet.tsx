/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageScenery } from '@loconet-web-gateway/api'
import { ActionRow, List } from '@loconet-web-gateway/ui'

import { SCENERY_LABELS } from '../../utils/sceneryKinds'
import MapSheet from '../MapSheet'
import SheetButtons, { type SheetButton } from '../SheetButtons'

/** What can be done to a piece of scenery from its sheet. */
export type SceneryChange = 'bigger' | 'smaller' | 'mirror' | 'copy' | 'remove'

export interface ScenerySheetProps {
  piece: VillageScenery
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onChange: (change: SceneryChange) => void
  onDone: () => void
}

const SIZE: SheetButton<SceneryChange>[] = [
  { value: 'bigger', label: 'Bigger', icon: 'plus' },
  { value: 'smaller', label: 'Smaller', icon: 'minus' },
]

const MORE: SheetButton<SceneryChange>[] = [
  { value: 'mirror', label: 'Mirror', icon: 'refresh' },
  { value: 'copy', label: 'Copy', icon: 'plus' },
]

/**
 * Everything about the piece of scenery picked on the map, in a sheet below it: bigger or smaller, flipped left to
 * right, a copy beside it, or taken away. It moves by dragging it on the map.
 */
export default function ScenerySheet({
  piece,
  detents,
  detent,
  container,
  onDetentChange,
  onChange,
  onDone,
}: ScenerySheetProps) {
  return (
    <MapSheet
      title={SCENERY_LABELS[piece.kind]}
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      <SheetButtons buttons={SIZE} onPress={onChange} />
      <SheetButtons buttons={MORE} onPress={onChange} />
      <List>
        <ActionRow
          label="Remove this piece"
          tone="danger"
          onClick={() => onChange('remove')}
        />
      </List>
    </MapSheet>
  )
}
