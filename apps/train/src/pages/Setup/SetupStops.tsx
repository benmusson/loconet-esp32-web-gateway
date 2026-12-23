/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { ActionRow, List, TextFieldRow } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import PlaceBadge from '../../components/PlaceBadge'
import StepperRow from '../../components/StepperRow'
import placeName from '../../features/settings/utils/placeName'
import numberedZones from '../../utils/numberedZones'
import rangeAt from '../../utils/rangeAt'
import replaceAt from '../../utils/replaceAt'
import ruleAt from '../../utils/ruleAt'
import StationCheck from './StationCheck'
import type { SetupStepProps } from './setupStep'

const NAME_LENGTH = ruleAt('zones.*.name')?.maxLength

/**
 * Setup step 4: name the places in the order the train passes them and pick the stations the
 * train runs between. Track spot numbers are under Advanced.
 */
export default function SetupStops({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  const [advanced, setAdvanced] = useState(false)
  const update = (index: number, zone: TrainZone) =>
    onChange({ ...config, zones: replaceAt(config.zones, index, zone) })
  const places = numberedZones(config.zones)
  return (
    <>
      <p className="setup-lead">
        Give each place a name, like Bakery or Church, and pick the two
        stations.
      </p>
      <List
        footer={
          <>
            <p>The train slows down in the place before a station by itself.</p>
            {errors.zones && <p className="setup-error">{errors.zones}</p>}
          </>
        }
      >
        {places.map(({ zone, number }) => {
          const path = `zones.${number - 1}`
          return (
            <TextFieldRow
              key={number}
              leading={<PlaceBadge number={number} station={zone.station} />}
              error={errors[`${path}.name`] ?? errors[`${path}.sensor`]}
              value={zone.name}
              maxLength={NAME_LENGTH}
              placeholder={`Place ${number}`}
              align="start"
              inputLabel={`Name of place ${number}`}
              onChange={(name) => update(number - 1, { ...zone, name })}
            >
              <StationCheck
                place={placeName(zone, number)}
                checked={zone.station}
                onCheckedChange={(station) =>
                  update(number - 1, { ...zone, station })
                }
              />
            </TextFieldRow>
          )
        })}
      </List>
      <List
        footer={
          advanced
            ? 'A track spot is the detector where the layout sees the train in that place. The learning lap fills these in.'
            : undefined
        }
      >
        <ActionRow
          label="Advanced"
          detail="Track spot numbers"
          expanded={advanced}
          onClick={() => setAdvanced(!advanced)}
        />
        {advanced &&
          places.map(({ zone, number }) => (
            <StepperRow
              key={number}
              label={placeName(zone, number)}
              value={zone.sensor}
              range={rangeAt('zones.*.sensor')}
              error={errors[`zones.${number - 1}.sensor`]}
              onValueChange={(sensor) =>
                update(number - 1, { ...zone, sensor })
              }
            />
          ))}
      </List>
    </>
  )
}
