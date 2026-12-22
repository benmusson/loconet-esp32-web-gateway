/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import './picturePicker.css'

/** One choice in a picture picker: its value, its name and its picture. */
export interface PictureChoice<T extends string> {
  value: T
  label: string
  picture: ReactNode
}

export interface PicturePickerProps<T extends string> {
  label: string
  choices: readonly PictureChoice<T>[]
  value: T | null
  compact?: boolean
  onChange: (value: T) => void
}

/**
 * Choices as pictures with their names, the chosen one marked, in a grid that a tap picks from; compact to sit in a
 * bar, such as the kinds of scenery along the bottom of the map.
 */
export default function PicturePicker<T extends string>({
  label,
  choices,
  value,
  compact = false,
  onChange,
}: PicturePickerProps<T>) {
  return (
    <fieldset
      className="picture-picker"
      data-compact={compact || undefined}
      aria-label={label}
    >
      <div className="picture-picker-grid">
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            className="picture-choice"
            aria-pressed={choice.value === value}
            onClick={() => onChange(choice.value)}
          >
            <span className="picture-thumb">{choice.picture}</span>
            <span className="picture-choice-label">{choice.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}
