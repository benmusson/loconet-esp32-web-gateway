/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useBack } from '@loconet-web-gateway/ui'
import { useRef } from 'react'
import { Navigate, useParams } from 'react-router'

import PlaceDetail from '../../features/settings/components/PlaceDetail'
import detailNumber from '../../features/settings/utils/detailNumber'
import settingsPath from '../../features/settings/utils/settingsPath'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** One place round the loop. Once removed, it stays on screen as it was while the page goes back. */
export default function PlacePage() {
  const { draft, errors, onChange } = useSettingsContext()
  const goBack = useBack()
  const number = detailNumber(useParams().number, draft.zones.length)
  const last = useRef<{ number: number; zone: TrainZone } | null>(null)
  if (number !== null) last.current = { number, zone: draft.zones[number - 1] }
  if (last.current === null) {
    return <Navigate to={settingsPath('places')} replace />
  }
  const { zone } = last.current
  const index = last.current.number - 1
  return (
    <DetailScreen
      title={zone.name.trim() || `Place ${index + 1}`}
      back={{ label: 'Places and stations', href: settingsPath('places') }}
    >
      <PlaceDetail
        zone={zone}
        number={index + 1}
        errors={errors}
        removable={index + 1 === draft.zones.length && index > 0}
        onChange={(changed) =>
          onChange({ ...draft, zones: replaceAt(draft.zones, index, changed) })
        }
        onRemove={() => {
          onChange({ ...draft, zones: draft.zones.slice(0, -1) })
          goBack(settingsPath('places'))
        }}
      />
    </DetailScreen>
  )
}
