/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useBack } from '@loconet-web-gateway/ui'
import { useSearchParams } from 'react-router'

import VillageEditor from '../../features/village/components/VillageEditor'
import useSettings from '../../hooks/useSettings'

/**
 * Arranging the village, opened over the station from the settings or the map: the editor on the whole screen,
 * opened on one building when the link names it.
 */
export default function VillagePage() {
  const zones = useSettings().data?.config.zones
  const goBack = useBack()
  const [params] = useSearchParams()
  const open = Number(params.get('building'))
  if (!zones) return null
  return (
    <VillageEditor
      zones={zones}
      open={Number.isInteger(open) && open > 0 ? open : null}
      onClose={() => goBack('/')}
    />
  )
}
