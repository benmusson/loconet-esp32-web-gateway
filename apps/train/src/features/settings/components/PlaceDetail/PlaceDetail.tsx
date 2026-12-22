/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { ActionRow, FieldRow, List, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import { RANGES, ZONE_NAME_LENGTH } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface PlaceDetailProps {
  zone: TrainZone
  number: number
  errors: ConfigErrors
  removable: boolean
  onChange: (zone: TrainZone) => void
  onRemove: () => void
}

/**
 * One place: its name and whether it is a station, how the train runs through it, and under
 * Advanced the track spot where the layout sees the train. Only the last place can be removed.
 */
export default function PlaceDetail({
  zone,
  number,
  errors,
  removable,
  onChange,
  onRemove,
}: PlaceDetailProps) {
  const error = (field: string) => errors[`zones.${number - 1}.${field}`]
  return (
    <>
      <List footer="The train runs between the stations, and slows down in the place before one by itself.">
        <FieldRow label="Name" error={error('name')}>
          <input
            className="ui-row-input"
            data-align="end"
            value={zone.name}
            maxLength={ZONE_NAME_LENGTH}
            placeholder={`Place ${number}`}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={error('name') ? true : undefined}
            onChange={(event) =>
              onChange({ ...zone, name: event.target.value })
            }
          />
        </FieldRow>
        <SwitchRow
          label="Station"
          checked={zone.station}
          onCheckedChange={(station) => onChange({ ...zone, station })}
        />
      </List>
      <List
        header="Timing"
        footer={
          zone.station
            ? 'The arrival speed is for the place before the station and into it. If the train takes longer than the time to cross at regular speed, it is stopped.'
            : 'If the train takes longer than this to cross the place at regular speed, it is stopped.'
        }
      >
        {zone.station && (
          <>
            <StepperRow
              label="Arrival speed"
              value={zone.approach_speed}
              range={RANGES.speed}
              error={error('approach_speed')}
              onValueChange={(approach_speed) =>
                onChange({ ...zone, approach_speed })
              }
            />
            <StepperRow
              label="Wait before stopping"
              value={zone.stop_delay_s}
              range={RANGES.stopDelay}
              unit="s"
              error={error('stop_delay_s')}
              onValueChange={(stop_delay_s) =>
                onChange({ ...zone, stop_delay_s })
              }
            />
          </>
        )}
        <StepperRow
          label="Time to cross"
          value={zone.timeout_s}
          range={RANGES.zoneTimeout}
          step={5}
          unit="s"
          error={error('timeout_s')}
          onValueChange={(timeout_s) => onChange({ ...zone, timeout_s })}
        />
      </List>
      <List
        header="Advanced"
        footer="The track spot is the detector where the layout sees the train in this place."
      >
        <StepperRow
          label="Track spot"
          value={zone.sensor}
          range={RANGES.sensor}
          error={error('sensor')}
          onValueChange={(sensor) => onChange({ ...zone, sensor })}
        />
      </List>
      {removable && (
        <List>
          <ActionRow
            label="Remove this place"
            tone="danger"
            onClick={onRemove}
          />
        </List>
      )}
    </>
  )
}
