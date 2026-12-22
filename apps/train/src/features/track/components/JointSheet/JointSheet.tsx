/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ActionRow, List } from '@loconet-web-gateway/ui'

import MapSheet from '../../../village/components/MapSheet'

export interface JointSheetProps {
  number: number
  removable: boolean
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onAddAfter: () => void
  onStraighten: () => void
  onRemove: () => void
  onDone: () => void
}

/**
 * What can be done with the joint picked on the loop: add one after it, straighten the track to the next, or take it
 * out. It moves by dragging it on the map, and its handles change the bend.
 */
export default function JointSheet({
  number,
  removable,
  detents,
  detent,
  container,
  onDetentChange,
  onAddAfter,
  onStraighten,
  onRemove,
  onDone,
}: JointSheetProps) {
  return (
    <MapSheet
      title={`Joint ${number}`}
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      <List footer="Drag the joint to move it. Drag its handles to change the bend.">
        <ActionRow label="Add a joint after this one" onClick={onAddAfter} />
        <ActionRow
          label="Straighten to the next joint"
          onClick={onStraighten}
        />
      </List>
      <List>
        <ActionRow
          label="Remove this joint"
          tone="danger"
          disabled={!removable}
          onClick={onRemove}
        />
      </List>
    </MapSheet>
  )
}
