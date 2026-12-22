/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ToggleGroup } from '@loconet-web-gateway/ui'
import { useDrag } from '@use-gesture/react'

import PieceThumb from '../../../track/components/PieceThumb'
import addChoices, {
  ADD_SECTIONS,
  type AddItem,
  type AddSection,
  addKey,
} from '../../utils/addChoices'
import SceneryThumb from '../SceneryThumb'
import StyleThumb from '../StyleThumb'
import './addPalette.css'

export interface AddPaletteProps {
  section: AddSection
  onSection: (section: AddSection) => void
  onAdd: (item: AddItem) => void
  onCarry: (
    item: AddItem,
    point: { x: number; y: number },
    last: boolean
  ) => void
}

function Picture({ item }: { item: AddItem }) {
  if (item.kind === 'piece') return <PieceThumb kind={item.piece} />
  if (item.kind === 'building') return <StyleThumb style={item.style} />
  return <SceneryThumb kind={item.scenery} />
}

/**
 * The things to add to the layout, in sections for track, buildings and scenery. A tap adds one in the middle of the
 * view; dragging one out onto the map puts it down where it is let go.
 */
export default function AddPalette({
  section,
  onSection,
  onAdd,
  onCarry,
}: AddPaletteProps) {
  const bind = useDrag(
    ({ args: [item], tap, xy: [x, y], last }) => {
      if (tap) onAdd(item as AddItem)
      else onCarry(item as AddItem, { x, y }, last)
    },
    { filterTaps: true, pointer: { capture: false } }
  )
  return (
    <div className="add-palette">
      <ToggleGroup
        aria-label="What to add"
        value={section}
        items={ADD_SECTIONS}
        size="sm"
        block
        onValueChange={onSection}
      />
      <ul className="add-palette-grid">
        {addChoices(section).map(({ item, label }) => (
          <li key={addKey(item)}>
            <button type="button" className="add-choice" {...bind(item)}>
              <span className="add-choice-picture">
                <Picture item={item} />
              </span>
              <span className="add-choice-label">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
