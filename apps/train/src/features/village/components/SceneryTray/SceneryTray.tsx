/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageSceneryKind } from '@loconet-web-gateway/api'

import { SCENERY_ORDER, SCENERY_SHORT_LABELS } from '../../utils/sceneryKinds'
import PicturePicker from '../PicturePicker'
import SceneryThumb from '../SceneryThumb'
import './sceneryTray.css'

export interface SceneryTrayProps {
  kind: VillageSceneryKind
  onKind: (kind: VillageSceneryKind) => void
}

/** The kinds of scenery along the bottom of the map as small pictures; the one picked goes down where the map is tapped. */
export default function SceneryTray({ kind, onKind }: SceneryTrayProps) {
  return (
    <div className="scenery-tray">
      <PicturePicker
        label="Scenery to place"
        compact
        choices={SCENERY_ORDER.map((each) => ({
          value: each,
          label: SCENERY_SHORT_LABELS[each],
          picture: <SceneryThumb kind={each} />,
        }))}
        value={kind}
        onChange={onKind}
      />
    </div>
  )
}
