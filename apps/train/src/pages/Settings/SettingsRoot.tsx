/* SPDX-License-Identifier: GPL-3.0-or-later */
import { NavBar, NavBarAction } from '@loconet-web-gateway/ui'

import SaveStatus from '../../components/SaveStatus'
import Screen from '../../components/Screen'
import SettingsGroups from './SettingsGroups'
import { useSettingsContext } from './settingsContext'

/** The first page of the settings, with Done back to the station. Changes save as they are made. */
export default function SettingsRoot() {
  const settings = useSettingsContext()
  return (
    <Screen
      nav={
        <NavBar
          title="Settings"
          large
          leading={
            <NavBarAction href="/" back>
              Done
            </NavBarAction>
          }
          trailing={<SaveStatus />}
        />
      }
    >
      <SettingsGroups
        config={settings.draft}
        saved={settings.saved}
        errors={settings.errors}
        problems={settings.problems}
        onChange={settings.onChange}
        onRestored={settings.onRestored}
      />
    </Screen>
  )
}
