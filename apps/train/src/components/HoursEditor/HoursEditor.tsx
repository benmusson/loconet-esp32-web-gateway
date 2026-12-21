/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainHours } from '@loconet-web-gateway/api'
import { Card, Field, Input, Select, Switch } from '@loconet-web-gateway/ui'

import timeZoneChoices from '../../utils/timeZoneChoices'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface HoursEditorProps {
  hours: TrainHours
  errors: ConfigErrors
  onChange: (hours: TrainHours) => void
}

/**
 * The station's opening hours: whether the trains start and finish by themselves each day, when
 * the station opens and closes, and the time zone.
 */
export default function HoursEditor({
  hours,
  errors,
  onChange,
}: HoursEditorProps) {
  return (
    <Card
      title="Opening hours"
      description="The trains start at opening time and finish at the next station at closing time. The gateway needs the network to know the time."
    >
      <Switch
        label="Open every day"
        checked={hours.enabled}
        onCheckedChange={(enabled) => onChange({ ...hours, enabled })}
      />
      <div className="field-row">
        <Field label="Opens at" error={errors['hours.open']}>
          <Input
            type="time"
            value={hours.open}
            onChange={(event) =>
              onChange({ ...hours, open: event.target.value })
            }
          />
        </Field>
        <Field label="Closes at" error={errors['hours.close']}>
          <Input
            type="time"
            value={hours.close}
            onChange={(event) =>
              onChange({ ...hours, close: event.target.value })
            }
          />
        </Field>
        <Field label="Time zone" error={errors['hours.time_zone']}>
          <Select
            value={hours.time_zone}
            options={timeZoneChoices(hours.time_zone)}
            onValueChange={(time_zone) => onChange({ ...hours, time_zone })}
          />
        </Field>
      </div>
    </Card>
  )
}
