import { Card, Field, Input, Select, Switch } from '@esp32-web/ui'

import timeZoneChoices from '../../utils/timeZoneChoices'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 5: when the show runs by itself each day, and in which time zone.
 */
export default function SetupTimes({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  const { schedule } = config
  return (
    <>
      <p className="setup-intro">
        The train can start and finish the show by itself every evening.
      </p>
      <Card>
        <Switch
          label="Run the show every day"
          checked={schedule.enabled}
          onCheckedChange={(enabled) =>
            onChange({ ...config, schedule: { ...schedule, enabled } })
          }
        />
        <div className="field-row">
          <Field label="Starts at" error={errors['schedule.start']}>
            <Input
              type="time"
              value={schedule.start}
              onChange={(event) =>
                onChange({
                  ...config,
                  schedule: { ...schedule, start: event.target.value },
                })
              }
            />
          </Field>
          <Field label="Ends at" error={errors['schedule.end']}>
            <Input
              type="time"
              value={schedule.end}
              onChange={(event) =>
                onChange({
                  ...config,
                  schedule: { ...schedule, end: event.target.value },
                })
              }
            />
          </Field>
        </div>
        <Field label="Time zone" error={errors['schedule.time_zone']}>
          <Select
            value={schedule.time_zone}
            options={timeZoneChoices(schedule.time_zone)}
            onValueChange={(time_zone) =>
              onChange({ ...config, schedule: { ...schedule, time_zone } })
            }
          />
        </Field>
      </Card>
    </>
  )
}
