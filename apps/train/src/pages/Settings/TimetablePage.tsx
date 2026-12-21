/* SPDX-License-Identifier: GPL-3.0-or-later */
import TimetableDetail from '../../features/settings/components/TimetableDetail'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** The timetable's speeds and chances. */
export default function TimetablePage() {
  const { draft, errors, onChange } = useSettingsContext()
  return (
    <DetailScreen title="Speeds and chances">
      <TimetableDetail
        timetable={draft.timetable}
        errors={errors}
        onChange={(timetable) => onChange({ ...draft, timetable })}
      />
    </DetailScreen>
  )
}
