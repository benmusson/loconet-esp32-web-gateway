/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageStyle } from '@loconet-web-gateway/api'

import { STYLE_ORDER, VILLAGE_STYLES } from '../../utils/villageStyles'
import StyleThumb from '../StyleThumb'
import './stylePicker.css'

export interface StylePickerProps {
  style: VillageStyle
  mirror: boolean
  onChange: (style: VillageStyle) => void
}

/** Every style of building as a picture with its name, the building's own marked, in a grid that a tap picks from. */
export default function StylePicker({
  style,
  mirror,
  onChange,
}: StylePickerProps) {
  return (
    <fieldset className="style-picker" aria-label="Style">
      <div className="style-picker-grid">
        {STYLE_ORDER.map((choice) => (
          <button
            key={choice}
            type="button"
            className="style-choice"
            aria-pressed={choice === style}
            onClick={() => onChange(choice)}
          >
            <StyleThumb style={choice} mirror={mirror} />
            <span className="style-choice-label">
              {VILLAGE_STYLES[choice].label}
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}
