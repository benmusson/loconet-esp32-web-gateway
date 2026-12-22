/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useBack } from '@loconet-web-gateway/ui'
import { useSearchParams } from 'react-router'

import settingsPath from '../../features/settings/utils/settingsPath'
import type { LayoutTab } from '../../features/village/components/EditorBars'
import LayoutEditor from '../../features/village/components/LayoutEditor'
import { useSettingsContext } from './settingsContext'

/**
 * The village's layout editor, pushed in from the village's page: the map on the whole screen with its Track,
 * Buildings and Scenery tabs, opened on the tab, building or new building the link asks for.
 */
export default function LayoutPage() {
  const { draft, onChange, onHold } = useSettingsContext()
  const goBack = useBack()
  const [params, setParams] = useSearchParams()
  const asked = params.get('building')
  const id = Number(asked)
  const askedTab = params.get('tab')
  const tab: LayoutTab =
    askedTab === 'track' || askedTab === 'scenery' ? askedTab : 'buildings'
  return (
    <LayoutEditor
      zones={draft.zones}
      tab={tab}
      open={
        asked === 'new' ? 'new' : Number.isInteger(id) && id > 0 ? id : null
      }
      onTab={(next) => setParams({ tab: next }, { replace: true })}
      onClose={() => goBack(settingsPath('village'))}
      onAdded={(added) =>
        setParams({ building: String(added) }, { replace: true })
      }
      onZones={(zones) => onChange({ ...draft, zones })}
      onHold={onHold}
    />
  )
}
