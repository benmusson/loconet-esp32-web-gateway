/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours } from '@loconet-web-gateway/api'
import { List, Row, SwitchRow } from '@loconet-web-gateway/ui'

import timeZoneChoices from '../../utils/timeZoneChoices'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface HoursGroupProps {
  hours: TrainHours
  errors: ConfigErrors
  header?: string
  onChange: (hours: TrainHours) => void
}

/**
 * The station's opening hours as a list: a switch for starting and finishing by itself each day,
 * then, while it is on, when the station opens and closes and in which time zone.
 */
export default function HoursGroup({
  hours,
  errors,
  header,
  onChange,
}: HoursGroupProps) {
  const shown =
    hours.enabled ||
    Boolean(
      errors['hours.open'] || errors['hours.close'] || errors['hours.time_zone']
    )
  return (
    <List
      header={header}
      footer="The train starts at opening time and finishes at the next station at closing time. The gateway needs the network to know the time."
    >
      <SwitchRow
        label="Open every day"
        checked={hours.enabled}
        onCheckedChange={(enabled) => onChange({ ...hours, enabled })}
      />
      {shown && (
        <>
          <Row label="Opens" field error={errors['hours.open']}>
            <input
              className="ui-row-input"
              type="time"
              value={hours.open}
              aria-invalid={errors['hours.open'] ? true : undefined}
              onChange={(event) =>
                onChange({ ...hours, open: event.target.value })
              }
            />
          </Row>
          <Row label="Closes" field error={errors['hours.close']}>
            <input
              className="ui-row-input"
              type="time"
              value={hours.close}
              aria-invalid={errors['hours.close'] ? true : undefined}
              onChange={(event) =>
                onChange({ ...hours, close: event.target.value })
              }
            />
          </Row>
          <Row label="Time zone" field error={errors['hours.time_zone']}>
            <select
              className="ui-row-select"
              value={hours.time_zone}
              onChange={(event) =>
                onChange({ ...hours, time_zone: event.target.value })
              }
            >
              {timeZoneChoices(hours.time_zone).map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </select>
          </Row>
        </>
      )}
    </List>
  )
}
