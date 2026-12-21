/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { NavBar } from '@loconet-web-gateway/ui'

import Screen from '../../components/Screen'
import ButtonDetail from '../../features/settings/components/ButtonDetail'
import ClockDetail from '../../features/settings/components/ClockDetail'
import PlaceDetail from '../../features/settings/components/PlaceDetail'
import TimetableDetail from '../../features/settings/components/TimetableDetail'
import lightsAt from '../../features/settings/utils/lightsAt'
import settingsHash from '../../features/settings/utils/settingsHash'
import type { SettingsView } from '../../features/settings/utils/settingsView'
import replaceAt from '../../utils/replaceAt'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface SettingsDetailProps {
  view: Exclude<SettingsView, { page: 'root' } | { page: 'lap' }>
  config: TrainConfig
  errors: ConfigErrors
  onChange: (config: TrainConfig) => void
}

function backToSettings() {
  location.hash = settingsHash()
}

function DetailContent({
  view,
  config,
  errors,
  onChange,
}: SettingsDetailProps) {
  if (view.page === 'clock') return <ClockDetail />
  if (view.page === 'timetable') {
    return (
      <TimetableDetail
        timetable={config.timetable}
        errors={errors}
        onChange={(timetable) => onChange({ ...config, timetable })}
      />
    )
  }
  const index = view.number - 1
  if (view.page === 'place') {
    return (
      <PlaceDetail
        zone={config.zones[index]}
        number={view.number}
        errors={errors}
        removable={view.number === config.zones.length && index > 0}
        onChange={(zone) =>
          onChange({ ...config, zones: replaceAt(config.zones, index, zone) })
        }
        onRemove={() => {
          onChange({ ...config, zones: config.zones.slice(0, -1) })
          backToSettings()
        }}
      />
    )
  }
  const { train } = config
  const changeButtons = (functions: TrainConfig['train']['functions']) =>
    onChange({ ...config, train: { ...train, functions } })
  return (
    <ButtonDetail
      button={train.functions[index]}
      index={index}
      errors={errors}
      onChange={(button) =>
        changeButtons(replaceAt(train.functions, index, button))
      }
      onLightsChange={(lights) =>
        changeButtons(lightsAt(train.functions, lights ? index : null))
      }
      onRemove={() => {
        changeButtons(train.functions.filter((_, at) => at !== index))
        backToSettings()
      }}
    />
  )
}

function detailTitle(
  view: SettingsDetailProps['view'],
  config: TrainConfig
): string {
  if (view.page === 'clock') return 'Clock'
  if (view.page === 'timetable') return 'Speeds and chances'
  if (view.page === 'place') {
    return config.zones[view.number - 1].name.trim() || `Place ${view.number}`
  }
  return (
    config.train.functions[view.number - 1].label.trim() ||
    `Button ${view.number}`
  )
}

/**
 * A settings page one step in from the first, with a back button to it: the timetable's speeds
 * and chances, the clock, one place, or one button.
 */
export default function SettingsDetail(props: SettingsDetailProps) {
  return (
    <Screen
      nav={
        <NavBar
          title={detailTitle(props.view, props.config)}
          back={{ label: 'Settings', href: settingsHash() }}
        />
      }
    >
      <DetailContent {...props} />
    </Screen>
  )
}
