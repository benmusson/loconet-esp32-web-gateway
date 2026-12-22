/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment } from '@loconet-web-gateway/api'
import { ActionRow, List } from '@loconet-web-gateway/ui'

import MapSheet from '../../../village/components/MapSheet'
import type { PieceChange } from '../../utils/editPiece'

export interface PieceSheetProps {
  segment: TrackSegment
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onChange: (change: PieceChange) => void
  onDone: () => void
}

const STRAIGHT: [PieceChange, string][] = [
  ['longer', 'Longer'],
  ['shorter', 'Shorter'],
]

const CURVE: [PieceChange, string][] = [
  ['wider', 'Wider'],
  ['tighter', 'Tighter'],
  ['more', 'Turn more'],
  ['less', 'Turn less'],
]

function title(segment: TrackSegment): string {
  if (segment.kind === 'straight') return 'Straight'
  return segment.turn > 0 ? 'Curve to the left' : 'Curve to the right'
}

/**
 * What can be done with the piece picked on the loop: a straight made longer or shorter, a curve made wider or
 * tighter or turning more or less, or the piece taken out. The other straights stretch to keep the loop closed.
 */
export default function PieceSheet({
  segment,
  detents,
  detent,
  container,
  onDetentChange,
  onChange,
  onDone,
}: PieceSheetProps) {
  const changes = segment.kind === 'straight' ? STRAIGHT : CURVE
  return (
    <MapSheet
      title={title(segment)}
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      <List footer="The straights stretch to keep the loop closed.">
        {changes.map(([change, label]) => (
          <ActionRow
            key={change}
            label={label}
            onClick={() => onChange(change)}
          />
        ))}
      </List>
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
