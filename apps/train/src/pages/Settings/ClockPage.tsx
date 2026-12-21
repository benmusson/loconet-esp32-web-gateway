/* SPDX-License-Identifier: GPL-3.0-or-later */
import ClockDetail from '../../features/settings/components/ClockDetail'
import TimeZoneGroup from '../../features/settings/components/TimeZoneGroup'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** The gateway's clock, and the time zone it keeps. */
export default function ClockPage() {
  const { draft, errors, onChange } = useSettingsContext()
  const { schedule } = draft
  return (
    <DetailScreen title="Clock">
      <ClockDetail />
      <TimeZoneGroup
        timeZone={schedule.time_zone}
        error={errors['schedule.time_zone']}
        onChange={(time_zone) =>
          onChange({ ...draft, schedule: { ...schedule, time_zone } })
        }
      />
    </DetailScreen>
  )
}
