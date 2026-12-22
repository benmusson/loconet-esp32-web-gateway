/* SPDX-License-Identifier: GPL-3.0-or-later */
import ScheduleGroup from '../../components/ScheduleGroup'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** The days and times the train runs by itself. */
export default function SchedulePage() {
  const { draft, errors, onChange } = useSettingsContext()
  return (
    <DetailScreen title="Schedule">
      <ScheduleGroup
        header="Days and times"
        schedule={draft.schedule}
        errors={errors}
        onChange={(schedule) => onChange({ ...draft, schedule })}
      />
    </DetailScreen>
  )
}
