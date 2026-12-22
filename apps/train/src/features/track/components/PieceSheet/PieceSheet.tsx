/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment } from '@loconet-web-gateway/api'
import { ActionRow, Button, type IconName, List } from '@loconet-web-gateway/ui'

import MapSheet from '../../../village/components/MapSheet'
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

type Choice = [PieceChange, string, IconName]

const STRAIGHT: Choice[][] = [
  [
    ['longer', 'Longer', 'plus'],
    ['shorter', 'Shorter', 'minus'],
  ],
]

const CURVE: Choice[][] = [
  [
    ['wider', 'Wider', 'plus'],
    ['tighter', 'Tighter', 'minus'],
  ],
  [
    ['more', 'Turn more', 'rotateCcw'],
    ['less', 'Turn less', 'refresh'],
  ],
]

const ADD: Choice[] = [
  ['addStraight', 'Straight', 'minus'],
  ['addLeft', 'Left', 'rotateCcw'],
  ['addRight', 'Right', 'refresh'],
]

function title(segment: TrackSegment): string {
  if (segment.kind === 'straight') return 'Straight'
  return segment.turn > 0 ? 'Curve to the left' : 'Curve to the right'
}

function Row({
  choices,
  onChange,
}: {
  choices: Choice[]
  onChange: (change: PieceChange) => void
}) {
  return (
    <div className="piece-sheet-row">
      {choices.map(([change, label, icon]) => (
        <Button
          key={change}
          variant="secondary"
          size="lg"
          icon={icon}
          onClick={() => onChange(change)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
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
        {rows.map((choices) => (
          <Row key={choices[0][0]} choices={choices} onChange={onChange} />
        ))}
        <h3 className="piece-sheet-heading">Add after</h3>
        <Row choices={ADD} onChange={onChange} />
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
