/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useBack } from '@loconet-web-gateway/ui'
import { Navigate } from 'react-router'

import PlaceDetail from '../../features/settings/components/PlaceDetail'
import useListDetail from '../../features/settings/hooks/useListDetail'
import placeName from '../../features/settings/utils/placeName'
import settingsPath from '../../features/settings/utils/settingsPath'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** One place round the loop. Once removed, it stays on screen as it was while the page goes back. */
export default function PlacePage() {
  const { draft, errors, onChange } = useSettingsContext()
  const goBack = useBack()
  const shown = useListDetail(draft.zones)
  if (shown === null) {
    return <Navigate to={settingsPath('places')} replace />
  }
  const { index, item: zone } = shown
  return (
    <DetailScreen
      title={placeName(zone, index + 1)}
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
