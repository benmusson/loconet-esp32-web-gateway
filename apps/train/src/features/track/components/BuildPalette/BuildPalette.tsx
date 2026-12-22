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

function SizeRow({
  label,
  value,
  values,
  unit,
  onChange,
}: {
  label: string
  value: number
  values: readonly number[]
  unit?: string
  onChange: (value: string) => void
}) {
  return (
    <div className="build-palette-size">
      <span className="build-palette-label">{label}</span>
      <ToggleGroup
        aria-label={label}
        value={String(value)}
        items={chips(values, unit)}
        size="sm"
        block
        onValueChange={onChange}
      />
    </div>
  )
}

/**
 * The palette for building a track piece by piece, kept low over the map: labelled rows for how long the next straight
 * is and how wide and far the next curve turns, Straight, Left and Right to add one at the open end, then Remove last, and Close the loop once the end is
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
        <SizeRow
          label="Straight"
          value={sizes.length}
          values={LENGTHS}
          onChange={set('length')}
        />
        <SizeRow
          label="Curve"
          value={sizes.radius}
          values={TRACK_RADII}
          onChange={set('radius')}
        />
        <SizeRow
          label="Turn"
          value={sizes.turn}
          values={TURNS}
          unit="°"
          onChange={set('turn')}
        />
      </div>
      <div className="build-palette-row">
        <Button
          variant="secondary"
          size="md"
          icon="minus"
          onClick={() => onAdd('straight')}
        >
          Straight
        </Button>
        <Button
          variant="secondary"
          size="md"
          icon="rotateCcw"
          onClick={() => onAdd('left')}
        >
          Left
        </Button>
        <Button
          variant="secondary"
          size="md"
          icon="refresh"
          onClick={() => onAdd('right')}
        >
          Right
        </Button>
      </div>
      <div className="build-palette-row">
        <Button
          variant="secondary"
          size="md"
          icon="trash"
          onClick={onRemoveLast}
        >
          Remove last
        </Button>
        {closing ? (
          <Button variant="primary" size="md" icon="check" onClick={onClose}>
            Close the loop
          </Button>
        ) : (
          <Button variant="secondary" size="md" icon="x" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  )
}
