/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  familyLabels,
  MESSAGE_FAMILIES,
  type MessageFamily,
} from '../../utils/messageFamily'

export interface FamilyFilterProps {
  selected: ReadonlySet<MessageFamily>
  onChange: (selected: Set<MessageFamily>) => void
}

/**
 * Coloured chips that double as the legend of message families and a filter: pick some to show
 * only those.
 */
export default function FamilyFilter({
  selected,
  onChange,
}: FamilyFilterProps) {
  const toggle = (family: MessageFamily) => {
    const next = new Set(selected)
    if (next.has(family)) next.delete(family)
    else next.add(family)
    onChange(next)
  }

  return (
    <fieldset className="family-filter" aria-label="Message families">
      {MESSAGE_FAMILIES.map((family) => (
        <button
          key={family}
          type="button"
          className="family-chip"
          data-family={family}
          aria-pressed={selected.has(family)}
          onClick={() => toggle(family)}
        >
          {familyLabels[family]}
        </button>
      ))}
      {selected.size > 0 && (
        <button
          type="button"
          className="family-clear"
          onClick={() => onChange(new Set())}
        >
          Show all
        </button>
      )}
    </fieldset>
  )
}
