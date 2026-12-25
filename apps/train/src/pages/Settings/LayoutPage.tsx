/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useBack } from '@loconet-web-gateway/ui'
import { useSearchParams } from 'react-router'

import settingsPath from '../../features/settings/utils/settingsPath'
import LayoutEditor from '../../features/village/components/LayoutEditor'
import { useSettingsContext } from './settingsContext'

/**
 * The village's layout editor, pushed in from the village's page: track, buildings and scenery on one map on the
 * whole screen, opened on the building or new building the link asks for.
 */
export default function LayoutPage() {
  const { draft, village, onChange } = useSettingsContext()
  const goBack = useBack()
  const [params, setParams] = useSearchParams()
  const asked = params.get('building')
  const id = Number(asked)
  return (
    <LayoutEditor
      village={village}
      zones={draft.zones}
      open={
        asked === 'new' ? 'new' : Number.isInteger(id) && id > 0 ? id : null
      }
      onClose={() => goBack(settingsPath('village'))}
      onAdded={(added) =>
        setParams({ building: String(added) }, { replace: true })
      }
      onZones={(zones) => onChange({ ...draft, zones })}
    />
  )
}
