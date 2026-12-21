/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { NavBar, NavBarAction } from '@loconet-web-gateway/ui'

import Screen from '../../components/Screen'
import SettingsGroups from './SettingsGroups'
import { useSettingsContext } from './settingsContext'

/**
 * The first page of the settings, with Cancel back to the station and Save.
 */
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
              Cancel
            </NavBarAction>
          }
          trailing={
            <NavBarAction
              strong
              disabled={!settings.dirty || settings.saving}
              onClick={settings.onSave}
            >
              Save
            </NavBarAction>
          }
        />
      }
    >
      <ErrorText error={settings.saveError} />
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
