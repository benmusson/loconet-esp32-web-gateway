/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, ToggleGroup } from '@loconet-web-gateway/ui'

import { TRACK_RADII } from '../../utils/trackPieces'
import './buildPalette.css'

/** The piece the palette adds next: how long a straight is, and a curve's radius and turn. */
export interface PaletteSizes {
  length: number
  radius: number
  turn: number
}

/** The kinds of piece the palette adds. */
export type PalettePiece = 'straight' | 'left' | 'right'

export interface BuildPaletteProps {
  sizes: PaletteSizes
  closing: boolean
  onSizes: (sizes: PaletteSizes) => void
  onAdd: (piece: PalettePiece) => void
  onRemoveLast: () => void
  onClose: () => void
  onCancel: () => void
}

const LENGTHS = [10, 20, 40, 80]
const TURNS = [15, 30, 45]

const chips = (values: readonly number[], unit = '') =>
  values.map((value) => ({ value: String(value), label: `${value}${unit}` }))

/**
 * The palette for building a track piece by piece: how long the next straight is and how wide and far the next curve
 * turns, Straight, Left and Right to add one at the open end, then Remove last, and Close the loop once the end is
 * back at the start, or Cancel until then.
 */
export default function BuildPalette({
  sizes,
  closing,
  onSizes,
  onAdd,
  onRemoveLast,
  onClose,
  onCancel,
}: BuildPaletteProps) {
  const set = (key: keyof PaletteSizes) => (value: string) =>
    onSizes({ ...sizes, [key]: Number(value) })
  return (
    <div className="build-palette">
      <div className="build-palette-sizes">
        <ToggleGroup
          aria-label="Straight length"
          value={String(sizes.length)}
          items={chips(LENGTHS)}
          size="sm"
          block
          onValueChange={set('length')}
        />
        <ToggleGroup
          aria-label="Curve radius"
          value={String(sizes.radius)}
          items={chips(TRACK_RADII)}
          size="sm"
          block
          onValueChange={set('radius')}
        />
        <ToggleGroup
          aria-label="Curve turn"
          value={String(sizes.turn)}
          items={chips(TURNS, '°')}
          size="sm"
          block
          onValueChange={set('turn')}
        />
      </div>
      <div className="build-palette-row">
        <Button
          variant="secondary"
          size="lg"
          icon="minus"
          onClick={() => onAdd('straight')}
        >
          Straight
        </Button>
        <Button
          variant="secondary"
          size="lg"
          icon="rotateCcw"
          onClick={() => onAdd('left')}
        >
          Left
        </Button>
        <Button
          variant="secondary"
          size="lg"
          icon="refresh"
          onClick={() => onAdd('right')}
        >
          Right
        </Button>
      </div>
      <div className="build-palette-row">
        <Button
          variant="secondary"
          size="lg"
          icon="trash"
          onClick={onRemoveLast}
        >
          Remove last
        </Button>
        {closing ? (
          <Button variant="primary" size="lg" icon="check" onClick={onClose}>
            Close the loop
          </Button>
        ) : (
          <Button variant="secondary" size="lg" icon="x" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  )
}
