/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { useBack } from '@loconet-web-gateway/ui'
import { useRef } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'

import HouseDetail from '../../features/lights/components/HouseDetail'
import settingsPath from '../../features/settings/utils/settingsPath'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import buildingName from '../../features/village/utils/buildingName'
import villagePath from '../../features/village/utils/villagePath'
import { VILLAGE_STYLES } from '../../features/village/utils/villageStyles'
import useTrain from '../../hooks/useTrain'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'

const LIGHTS = { label: 'Village lights', href: settingsPath('lights') }

/**
 * One building with its own LEDs. Once its lights are taken away, it stays on screen as it was while the page goes
 * back.
 */
export default function HousePage() {
  const { value, errors, unsaved, saveError, onChange } = useVillageDraft()
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const goBack = useBack()
  const navigate = useNavigate()
  const id = Number(useParams().building)
  const last = useRef<{ index: number; building: VillageBuilding } | null>(null)
  const index = value?.buildings.findIndex(
    (building) => building.id === id && building.lights !== null
  )
  if (value && index !== undefined && index >= 0) {
    last.current = { index, building: value.buildings[index] }
  }
  if (!value) return null
  if (last.current === null) {
    return <Navigate to={settingsPath('lights')} replace />
  }
  const { index: at, building } = last.current
  if (!building.lights) return null
  const wrong = Object.keys(errors).length > 0
  const change = (next: VillageBuilding) =>
    onChange({ buildings: replaceAt(value.buildings, at, next) })
  return (
    <DetailScreen title={buildingName(building)} back={LIGHTS}>
      <ErrorText error={saveError} />
      <HouseDetail
        building={building}
        lights={building.lights}
        index={at}
        errors={errors}
        findable={connected && !unsaved && !wrong}
        placeholder={VILLAGE_STYLES[building.style].label}
        onChange={change}
        onArrange={() => navigate(villagePath(building.id))}
        onRemove={() => {
          change({ ...building, lights: null })
          goBack(settingsPath('lights'))
        }}
      />
    </DetailScreen>
  )
}
