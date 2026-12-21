/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon } from '@loconet-web-gateway/ui'

export interface StationCheckProps {
  place: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

/**
 * A "Station" button at the end of a place's row, ticked gold when the place is a station.
 */
export default function StationCheck({
  place,
  checked,
  onCheckedChange,
}: StationCheckProps) {
  return (
    <button
      type="button"
      className="station-check"
      aria-pressed={checked}
      aria-label={`${place} is a station`}
      onClick={() => onCheckedChange(!checked)}
    >
      <span className="station-check-mark" aria-hidden>
        {checked && <Icon name="check" size={14} />}
      </span>
      Station
    </button>
  )
}
