/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsConfig } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { useBack } from '@loconet-web-gateway/ui'
import { useRef } from 'react'
import { Navigate, useParams } from 'react-router'

import HouseDetail from '../../features/lights/components/HouseDetail'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import { houseName } from '../../features/lights/utils/lightsRules'
import detailNumber from '../../features/settings/utils/detailNumber'
import settingsPath from '../../features/settings/utils/settingsPath'
import useDrawnHouses from '../../features/village/hooks/useDrawnHouses'
import useTrain from '../../hooks/useTrain'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'

const LIGHTS = { label: 'Village lights', href: settingsPath('lights') }

/** One house with its own LEDs. Once removed, it stays on screen as it was while the page goes back. */
export default function HousePage() {
  const { config, errors, unsaved, saveError, onChange } = useLightsDraft()
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const drawn = useDrawnHouses()
  const goBack = useBack()
  const param = useParams().number
  const last = useRef<{ index: number; config: LightsConfig } | null>(null)
  const number = config ? detailNumber(param, config.houses.length) : null
  if (config && number !== null) last.current = { index: number - 1, config }
  if (!config) return null
  if (last.current === null) {
    return <Navigate to={settingsPath('lights')} replace />
  }
  const { index, config: shown } = last.current
  const houses = shown.houses
  const wrong = Object.keys(errors).length > 0
  return (
    <DetailScreen title={houseName(houses[index], index)} back={LIGHTS}>
      <ErrorText error={saveError} />
      <HouseDetail
        houses={houses}
        index={index}
        drawn={drawn}
        errors={errors}
        findable={connected && !unsaved && !wrong}
        onChange={(house) =>
          onChange({ ...shown, houses: replaceAt(houses, index, house) })
        }
        onRemove={() => {
          onChange({ ...shown, houses: houses.filter((_, at) => at !== index) })
          goBack(settingsPath('lights'))
        }}
      />
    </DetailScreen>
  )
}
