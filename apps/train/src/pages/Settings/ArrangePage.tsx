/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useBack } from '@loconet-web-gateway/ui'
import { useSearchParams } from 'react-router'
import settingsPath from '../../features/settings/utils/settingsPath'
import VillageEditor from '../../features/village/components/VillageEditor'
import { useSettingsContext } from './settingsContext'

/**
 * Arranging the village, pushed in from the village's page or a building's: the map on the whole screen, opened on
 * one building when the link names it.
 */
export default function ArrangePage() {
  const zones = useSettingsContext().draft.zones
  const goBack = useBack()
  const [params] = useSearchParams()
  const open = Number(params.get('building'))
  return (
    <VillageEditor
      zones={zones}
      open={Number.isInteger(open) && open > 0 ? open : null}
      onClose={() => goBack(settingsPath('village'))}
    />
  )
}
