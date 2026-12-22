/* SPDX-License-Identifier: GPL-3.0-or-later */
import { FieldRow, List, SelectField } from '@loconet-web-gateway/ui'

import timeZoneChoices from '../../../../utils/timeZoneChoices'

export interface TimeZoneGroupProps {
  timeZone: string
  error?: string
  onChange: (timeZone: string) => void
}

/**
 * The time zone the gateway keeps its clock and the schedule in, saved with the other settings.
 */
export default function TimeZoneGroup({
  timeZone,
  error,
  onChange,
}: TimeZoneGroupProps) {
  return (
    <List
      header="Time zone"
      footer="The clock and the schedule’s start and stop times are in this time zone. It is saved with the other settings."
    >
      <FieldRow label="Time zone" error={error}>
        <SelectField
          label="Time zone"
          value={timeZone}
          options={timeZoneChoices(timeZone)}
          onChange={onChange}
        />
      </FieldRow>
    </List>
  )
}
