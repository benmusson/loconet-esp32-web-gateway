/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { List, NavigationRow, useBack } from '@loconet-web-gateway/ui'
import { useRef } from 'react'
import { Navigate, useParams } from 'react-router'

import newLights from '../../features/lights/utils/newLights'
import settingsPath from '../../features/settings/utils/settingsPath'
import BuildingDisplayField from '../../features/village/components/BuildingDisplayField'
import BuildingLightsField from '../../features/village/components/BuildingLightsField'
import BuildingNameField from '../../features/village/components/BuildingNameField'
import BuildingRemoveField from '../../features/village/components/BuildingRemoveField'
import BuildingStyleField from '../../features/village/components/BuildingStyleField'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import buildingName from '../../features/village/utils/buildingName'
import villagePath from '../../features/village/utils/villagePath'
import useTrain from '../../hooks/useTrain'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'

const VILLAGE = { label: 'Village', href: settingsPath('village') }

/**
 * One building of the village: its name, style, how it is shown and its lights, saved as they change, with rows that
 * show it on the map and remove it. Once removed, it stays on screen as it was while the page goes back.
 */
export default function BuildingPage() {
  const { value, errors, unsaved, onChange, onSave } = useVillageDraft()
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const goBack = useBack()
  const id = Number(useParams().building)
  const last = useRef<{ index: number; building: VillageBuilding } | null>(null)
  const index = value?.buildings.findIndex((building) => building.id === id)
  if (value && index !== undefined && index >= 0) {
    last.current = { index, building: value.buildings[index] }
  }
  if (!value) return null
  if (last.current === null) {
    return <Navigate to={settingsPath('village')} replace />
  }
  const { index: at, building } = last.current
  const error = (field: string) => errors[`buildings.${at}.${field}`]
  const change = (next: VillageBuilding) =>
    onChange({ buildings: replaceAt(value.buildings, at, next) })
  return (
    <DetailScreen title={buildingName(building)} back={VILLAGE}>
      <BuildingNameField
        building={building}
        error={error('name')}
        onChange={change}
      />
      <BuildingStyleField building={building} onChange={change} />
      <BuildingDisplayField building={building} onChange={change} />
      <BuildingLightsField
        building={building}
        errors={{
          firstLed: error('lights.first_led'),
          ledCount: error('lights.led_count'),
        }}
        findable={connected && !unsaved && Object.keys(errors).length === 0}
        onChange={change}
        onEnable={(on) =>
          change({
            ...building,
            lights: on ? newLights(value.buildings) : null,
          })
        }
      />
      <List>
        <NavigationRow
          label="Show on the map"
          href={villagePath(building.id)}
        />
      </List>
      <BuildingRemoveField
        onRemove={() => {
          onSave({
            buildings: value.buildings.filter(({ id: other }) => other !== id),
          })
          goBack(settingsPath('village'))
        }}
      />
    </DetailScreen>
  )
}
