/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type TrackPiece,
  VILLAGE_DEPTH,
  VILLAGE_WIDTH,
} from '@loconet-web-gateway/api'
import { List } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'

export interface PieceNumbersProps {
  piece: TrackPiece
  onChange: (piece: TrackPiece) => void
}

type Field = Exclude<keyof TrackPiece, 'kind'>

interface Row {
  field: Field
  label: string
  min: number
  max: number
  unit?: string
}

const ACROSS = { min: 0, max: VILLAGE_WIDTH }
const DOWN = { min: 0, max: VILLAGE_DEPTH }
const HEADING = { min: 0, max: 359, unit: '°' }
const REACH = { min: 0, max: VILLAGE_WIDTH }

const WHERE: Row[] = [
  { field: 'x', label: 'Across', ...ACROSS },
  { field: 'y', label: 'Down', ...DOWN },
  { field: 'heading', label: 'Heading', ...HEADING },
]

const SHAPE: Record<TrackPiece['kind'], Row[]> = {
  straight: [{ field: 'length', label: 'Length', min: 1, max: 2000 }],
  curve: [
    { field: 'radius', label: 'Radius', min: 1, max: 2000 },
    { field: 'turn', label: 'Turn', min: -360, max: 360, unit: '°' },
  ],
  flex: [
    { field: 'end_x', label: 'End across', ...ACROSS },
    { field: 'end_y', label: 'End down', ...DOWN },
    { field: 'end_heading', label: 'End heading', ...HEADING },
    { field: 'start_handle', label: 'Start handle', ...REACH },
    { field: 'end_handle', label: 'End handle', ...REACH },
  ],
}

function Rows({ rows, piece, onChange }: PieceNumbersProps & { rows: Row[] }) {
  return (
    <>
      {rows.map(({ field, label, min, max, unit }) => (
        <StepperRow
          key={field}
          label={label}
          value={piece[field]}
          range={{ min, max }}
          unit={unit}
          onValueChange={(value) => onChange({ ...piece, [field]: value })}
        />
      ))}
    </>
  )
}

/**
 * A piece's numbers to set by hand: where it starts, in map units across and down, the way it runs from there, and
 * its length, its radius and turn, or where a flex piece ends and how far its handles reach.
 */
export default function PieceNumbers({ piece, onChange }: PieceNumbersProps) {
  return (
    <>
      <List header="Where it starts">
        <Rows rows={WHERE} piece={piece} onChange={onChange} />
      </List>
      <List header="Shape">
        <Rows rows={SHAPE[piece.kind]} piece={piece} onChange={onChange} />
      </List>
    </>
  )
}
