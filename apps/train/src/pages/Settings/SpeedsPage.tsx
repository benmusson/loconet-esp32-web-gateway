/* SPDX-License-Identifier: GPL-3.0-or-later */
import TimetableDetail from '../../features/settings/components/TimetableDetail'
import settingsPath from '../../features/settings/utils/settingsPath'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** The timetable's speeds and chances. */
export default function SpeedsPage() {
  const { draft, errors, onChange } = useSettingsContext()
  return (
    <DetailScreen
      title="Speeds and chances"
      back={{ label: 'Timetable', href: settingsPath('timetable') }}
    >
      <TimetableDetail
        timetable={draft.timetable}
        errors={errors}
        onChange={(timetable) => onChange({ ...draft, timetable })}
      />
    </DetailScreen>
  )
}
