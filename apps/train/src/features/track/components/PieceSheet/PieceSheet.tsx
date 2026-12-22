/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment } from '@loconet-web-gateway/api'
import { ActionRow, List } from '@loconet-web-gateway/ui'

import MapSheet from '../../../village/components/MapSheet'
import SheetButtons, {
  type SheetButton,
} from '../../../village/components/SheetButtons'
import type { PieceChange } from '../../utils/editPiece'
import './pieceSheet.css'

export interface PieceSheetProps {
  segment: TrackSegment
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onChange: (change: PieceChange) => void
  onDone: () => void
}

type Choice = SheetButton<PieceChange>

const STRAIGHT: Choice[][] = [
  [
    { value: 'longer', label: 'Longer', icon: 'plus' },
    { value: 'shorter', label: 'Shorter', icon: 'minus' },
  ],
]

const CURVE: Choice[][] = [
  [
    { value: 'wider', label: 'Wider', icon: 'plus' },
    { value: 'tighter', label: 'Tighter', icon: 'minus' },
  ],
  [
    { value: 'more', label: 'Turn more', icon: 'rotateCcw' },
    { value: 'less', label: 'Turn less', icon: 'refresh' },
  ],
]

const ADD: Choice[] = [
  { value: 'addStraight', label: 'Straight', icon: 'minus' },
  { value: 'addLeft', label: 'Left', icon: 'rotateCcw' },
  { value: 'addRight', label: 'Right', icon: 'refresh' },
]

function title(segment: TrackSegment): string {
  if (segment.kind === 'straight') return 'Straight'
  return segment.turn > 0 ? 'Curve to the left' : 'Curve to the right'
}

/**
 * What can be done with the piece picked on the loop, as big buttons that fit the sheet while it is low: a straight
 * made longer or shorter, a curve made wider or tighter or turning more or less, a straight or a curve either way
 * added after it, or the piece taken out. The other straights stretch to keep the loop closed.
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
  const rows = segment.kind === 'straight' ? STRAIGHT : CURVE
  return (
    <MapSheet
      title={title(segment)}
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      <div className="piece-sheet-rows">
        {rows.map((buttons) => (
          <SheetButtons
            key={buttons[0].value}
            buttons={buttons}
            onPress={onChange}
          />
        ))}
        <h3 className="piece-sheet-heading">Add after</h3>
        <SheetButtons buttons={ADD} onPress={onChange} />
      </div>
      <List footer="The straights stretch to keep the loop closed.">
        <ActionRow
          label="Remove this piece"
          tone="danger"
          onClick={() => onChange('remove')}
        />
      </List>
    </MapSheet>
  )
}
