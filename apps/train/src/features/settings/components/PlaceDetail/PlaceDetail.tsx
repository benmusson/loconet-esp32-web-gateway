/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainZone } from '@loconet-web-gateway/api'
import {
  ActionRow,
  List,
  SwitchRow,
  TextFieldRow,
} from '@loconet-web-gateway/ui'
import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'
import type { FormErrors } from '../../../../utils/formErrors'

export interface PlaceDetailProps {
  zone: TrainZone
  number: number
  errors: FormErrors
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
  const field = useFieldBinder(zone, onChange, errors, `zones.${number - 1}`)
  return (
    <>
      <List footer="The train runs between the stations, and slows down in the place before one by itself.">
        <TextFieldRow {...field.text('name')} placeholder={`Place ${number}`} />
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
            <StepperRow {...field.number('approach_speed')} />
            <StepperRow {...field.number('stop_delay_s')} unit="s" />
          </>
        )}
        <StepperRow {...field.number('timeout_s')} step={5} unit="s" />
      </List>
      <List
        header="Advanced"
        footer="The track spot is the detector where the layout sees the train in this place."
      >
        <StepperRow {...field.number('sensor')} />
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
