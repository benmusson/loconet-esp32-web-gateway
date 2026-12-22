/* SPDX-License-Identifier: GPL-3.0-or-later */
import TimetableGroup from '../../features/settings/components/TimetableGroup'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** The timetable: the waits at stations and the kinds of variety, with the speeds and chances a step further in. */
export default function TimetablePage() {
  const { draft, errors, onChange } = useSettingsContext()
  return (
    <DetailScreen title="Timetable">
      <TimetableGroup
        timetable={draft.timetable}
        errors={errors}
        onChange={(timetable) => onChange({ ...draft, timetable })}
      />
    </DetailScreen>
  )
}
