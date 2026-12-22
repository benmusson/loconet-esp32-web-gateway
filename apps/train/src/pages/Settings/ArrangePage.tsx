/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useBack } from '@loconet-web-gateway/ui'
import { useSearchParams } from 'react-router'
import settingsPath from '../../features/settings/utils/settingsPath'
import VillageEditor from '../../features/village/components/VillageEditor'
import { useSettingsContext } from './settingsContext'

/**
 * The village's map editor, pushed in from the village's page: the map on the whole screen, opened on one building,
 * or on a new one, when the link says so.
 */
export default function ArrangePage() {
  const zones = useSettingsContext().draft.zones
  const goBack = useBack()
  const [params, setParams] = useSearchParams()
  const asked = params.get('building')
  const id = Number(asked)
  return (
    <VillageEditor
      zones={zones}
      open={
        asked === 'new' ? 'new' : Number.isInteger(id) && id > 0 ? id : null
      }
      onClose={() => goBack(settingsPath('village'))}
      onAdded={(added) =>
        setParams({ building: String(added) }, { replace: true })
      }
    />
  )
}
