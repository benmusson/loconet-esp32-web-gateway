/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import HoursGroup from '../../components/HoursGroup'
import AdvancedGroup from '../../features/settings/components/AdvancedGroup'
import BackupGroup from '../../features/settings/components/BackupGroup'
import ButtonsGroup from '../../features/settings/components/ButtonsGroup'
import PlacesGroup from '../../features/settings/components/PlacesGroup'
import ProblemsGroup from '../../features/settings/components/ProblemsGroup'
import TestLapGroup from '../../features/settings/components/TestLapGroup'
import TimetableGroup from '../../features/settings/components/TimetableGroup'
import TrainGroup from '../../features/settings/components/TrainGroup'
import type { SettingsProblem } from '../../features/settings/utils/settingsProblems'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface SettingsRootProps {
  config: TrainConfig
  saved: TrainConfig
  errors: ConfigErrors
  problems: SettingsProblem[]
  onChange: (config: TrainConfig) => void
  onRestored: (config: TrainConfig) => void
}

/**
 * The first page of the settings: what to fix before saving, if anything, then the timetable,
 * the places and the test lap, the opening hours, the train, its buttons, backups and the way to
 * the Command Station.
 */
export default function SettingsRoot({
  config,
  saved,
  errors,
  problems,
  onChange,
  onRestored,
}: SettingsRootProps) {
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
      <HoursGroup
        header="Opening hours"
        hours={config.hours}
        errors={errors}
        onChange={(hours) => onChange({ ...config, hours })}
      />
      <TrainGroup config={config} errors={errors} onChange={onChange} />
      <ButtonsGroup
        buttons={config.functions}
        errors={errors}
        onChange={(functions) => onChange({ ...config, functions })}
      />
      <BackupGroup saved={saved} onRestored={onRestored} />
      <AdvancedGroup />
    </>
  )
}
