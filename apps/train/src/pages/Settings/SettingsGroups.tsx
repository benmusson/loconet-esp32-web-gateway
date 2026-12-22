/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import ScheduleGroup from '../../components/ScheduleGroup'
import LightsGroup from '../../features/lights/components/LightsGroup'
import AdvancedGroup from '../../features/settings/components/AdvancedGroup'
import BackupGroup from '../../features/settings/components/BackupGroup'
import PlacesGroup from '../../features/settings/components/PlacesGroup'
import ProblemsGroup from '../../features/settings/components/ProblemsGroup'
import TestLapGroup from '../../features/settings/components/TestLapGroup'
import TimetableGroup from '../../features/settings/components/TimetableGroup'
import TrainGroup from '../../features/settings/components/TrainGroup'
import type { SettingsProblem } from '../../features/settings/utils/settingsProblems'
import VillageGroup from '../../features/village/components/VillageGroup'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface SettingsGroupsProps {
  config: TrainConfig
  saved: TrainConfig
  errors: ConfigErrors
  problems: SettingsProblem[]
  onChange: (config: TrainConfig) => void
  onRestored: (config: TrainConfig) => void
}

/**
 * The groups on the first page of the settings: what to fix before saving, if anything, then the timetable,
 * the places and the test lap, the schedule, the train and its buttons, the village and its lights, backups, the
 * clock and the way to the Command Station.
 */
export default function SettingsGroups({
  config,
  saved,
  errors,
  problems,
  onChange,
  onRestored,
}: SettingsGroupsProps) {
  return (
    <>
      {problems.length > 0 && <ProblemsGroup problems={problems} />}
      <TimetableGroup
        timetable={config.timetable}
        errors={errors}
        onChange={(timetable) => onChange({ ...config, timetable })}
      />
      <PlacesGroup
        zones={config.zones}
        errors={errors}
        onChange={(zones) => onChange({ ...config, zones })}
      />
      <TestLapGroup />
      <ScheduleGroup
        header="Schedule"
        schedule={config.schedule}
        errors={errors}
        onChange={(schedule) => onChange({ ...config, schedule })}
      />
      <TrainGroup
        train={config.train}
        errors={errors}
        onChange={(train) => onChange({ ...config, train })}
      />
      <VillageGroup />
      <LightsGroup />
      <BackupGroup saved={saved} onRestored={onRestored} />
      <AdvancedGroup />
    </>
  )
}
