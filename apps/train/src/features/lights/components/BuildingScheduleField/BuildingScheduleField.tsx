/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageSchedule } from '@loconet-web-gateway/api'
import { FieldRow, List, SwitchRow, TimeField } from '@loconet-web-gateway/ui'

export interface BuildingScheduleFieldProps {
  schedule: VillageSchedule
  onChange: (schedule: VillageSchedule) => void
}

const ON_AT = '17:00'
const OFF_AT = '21:00'

/**
 * A lit building's own times, such as a shop that closes at 9 pm: when it lights in place of Dusk and when it goes
 * dark in place of Lights out. Each is off until switched on.
 */
export default function BuildingScheduleField({
  schedule,
  onChange,
}: BuildingScheduleFieldProps) {
  return (
    <List
      header="Own times"
      footer="Without its own times the building follows Dusk and Lights out."
    >
      <SwitchRow
        label="Lights at a set time"
        checked={schedule.on !== null}
        onCheckedChange={(set) =>
          onChange({ ...schedule, on: set ? ON_AT : null })
        }
      />
      {schedule.on !== null && (
        <FieldRow label="On at">
          <TimeField
            label="On at"
            value={schedule.on}
            onChange={(on) => onChange({ ...schedule, on })}
          />
        </FieldRow>
      )}
      <SwitchRow
        label="Goes dark at a set time"
        checked={schedule.off !== null}
        onCheckedChange={(set) =>
          onChange({ ...schedule, off: set ? OFF_AT : null })
        }
      />
      {schedule.off !== null && (
        <FieldRow label="Off at">
          <TimeField
            label="Off at"
            value={schedule.off}
            onChange={(off) => onChange({ ...schedule, off })}
          />
        </FieldRow>
      )}
    </List>
  )
}
