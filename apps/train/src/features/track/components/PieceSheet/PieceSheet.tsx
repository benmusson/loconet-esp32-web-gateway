/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'
import { ActionRow, List, SwitchRow } from '@loconet-web-gateway/ui'

import MapSheet from '../../../village/components/MapSheet'
import SheetButtons, {
  type SheetButton,
} from '../../../village/components/SheetButtons'
import PieceNumbers from '../PieceNumbers'

/** What can be done to a piece of track from its sheet. */
export type PieceChange = 'left' | 'right' | 'flip' | 'remove'

export interface PieceSheetProps {
  piece: TrackPiece
  joined: boolean
  wholeTrack: boolean
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onChange: (change: PieceChange) => void
  onNumbers: (piece: TrackPiece) => void
  onWholeTrack: (on: boolean) => void
  onDone: () => void
}

const TITLES: Record<TrackPiece['kind'], string> = {
  straight: 'Straight',
  curve: 'Curve',
  flex: 'Flex track',
}

const TURNS: SheetButton<PieceChange>[] = [
  { value: 'left', label: 'Turn left', icon: 'rotateCcw' },
  { value: 'right', label: 'Turn right', icon: 'rotateCw' },
]

const FLIP: SheetButton<PieceChange> = {
  value: 'flip',
  label: 'Flip',
  icon: 'flip',
}

/**
 * Everything about the piece of track picked on the map: turning it a step either way, flipping a curve, whether a
 * drag moves the whole track joined to it, its numbers by hand, and a row that removes it. It moves, and its handles
 * turn and bend it, by dragging on the map.
 */
export default function PieceSheet({
  piece,
  joined,
  wholeTrack,
  detents,
  detent,
  container,
  onDetentChange,
  onChange,
  onNumbers,
  onWholeTrack,
  onDone,
}: PieceSheetProps) {
  return (
    <MapSheet
      title={TITLES[piece.kind]}
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      <SheetButtons
        buttons={piece.kind === 'curve' ? [...TURNS, FLIP] : TURNS}
        onPress={onChange}
      />
      {joined && (
        <List>
          <SwitchRow
            label="Move the whole track"
            detail="Dragging this piece moves every piece joined to it."
            checked={wholeTrack}
            onCheckedChange={onWholeTrack}
          />
        </List>
      )}
      <PieceNumbers piece={piece} onChange={onNumbers} />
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
