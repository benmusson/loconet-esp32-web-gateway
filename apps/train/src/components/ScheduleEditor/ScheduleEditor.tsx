import { Card, Checkbox, Field, Input, Select } from '@esp32-web/ui'
import type { TrainSchedule } from '@loconet-gateway/api'

import timeZoneChoices from '../../utils/timeZoneChoices'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface ScheduleEditorProps {
  schedule: TrainSchedule
  errors: ConfigErrors
  onChange: (schedule: TrainSchedule) => void
}

/**
 * The daily show: whether it runs on its own, when it starts and ends, and the time zone.
 */
export default function ScheduleEditor({
  schedule,
  errors,
  onChange,
}: ScheduleEditorProps) {
  return (
    <Card
      title="Daily show"
      description="The gateway starts and stops the show by itself. It needs the network to know the time."
    >
      <Checkbox
        label="Run the show every day"
        checked={schedule.enabled}
        onCheckedChange={(enabled) => onChange({ ...schedule, enabled })}
      />
      <div className="field-row">
        <Field label="Starts at" error={errors['schedule.start']}>
          <Input
            type="time"
            value={schedule.start}
            onChange={(event) =>
              onChange({ ...schedule, start: event.target.value })
            }
          />
        </Field>
        <Field label="Ends at" error={errors['schedule.end']}>
          <Input
            type="time"
            value={schedule.end}
            onChange={(event) =>
              onChange({ ...schedule, end: event.target.value })
            }
          />
        </Field>
        <Field label="Time zone" error={errors['schedule.time_zone']}>
          <Select
            value={schedule.time_zone}
            options={timeZoneChoices(schedule.time_zone)}
            onValueChange={(time_zone) => onChange({ ...schedule, time_zone })}
          />
        </Field>
      </div>
    </Card>
  )
}
