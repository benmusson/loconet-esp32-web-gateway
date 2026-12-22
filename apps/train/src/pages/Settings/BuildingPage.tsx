/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { List, Row, useBack } from '@loconet-web-gateway/ui'
import { useRef } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'

import newLights from '../../features/lights/utils/newLights'
import settingsPath from '../../features/settings/utils/settingsPath'
import BuildingFields from '../../features/village/components/BuildingFields'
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
  const { value, errors, unsaved, saveError, onChange, onSave } =
    useVillageDraft()
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const goBack = useBack()
  const navigate = useNavigate()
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
  const wrong = Object.keys(errors).length > 0
  const change = (next: VillageBuilding) =>
    onChange({ buildings: replaceAt(value.buildings, at, next) })
  return (
    <DetailScreen title={buildingName(building)} back={VILLAGE}>
      <ErrorText error={saveError} />
      <BuildingFields
        building={building}
        index={at}
        errors={errors}
        findable={connected && !unsaved && !wrong}
        findNote="It blinks once its LEDs are saved and the Light Controller is connected."
        onChange={change}
        onLights={(on) =>
          change({
            ...building,
            lights: on ? newLights(value.buildings) : null,
          })
        }
      />
      <List>
        <Row
          label="Show on the map"
          accessory="chevron"
          onClick={() => navigate(villagePath(building.id))}
        />
      </List>
      <List>
        <Row
          label="Remove this building"
          tone="danger"
          onClick={() => {
            onSave({
              buildings: value.buildings.filter(
                ({ id: other }) => other !== id
              ),
            })
            goBack(settingsPath('village'))
          }}
        />
      </List>
    </DetailScreen>
  )
}
