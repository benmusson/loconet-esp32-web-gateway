/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import newLights from '../../features/lights/utils/newLights'
import settingsPath from '../../features/settings/utils/settingsPath'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import buildingName from '../../features/village/utils/buildingName'
import { VILLAGE_STYLES } from '../../features/village/utils/villageStyles'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'

const LIGHTS = { label: 'Village lights', href: settingsPath('lights') }

/**
 * The buildings without lights, to pick one that gets them: its lights start after the last LED in use, and its page
 * opens to set them.
 */
export default function AssignPage() {
  const { value, onSave } = useVillageDraft()
  const navigate = useNavigate()
  if (!value) return null
  const { buildings } = value
  return (
    <DetailScreen title="Assign" back={LIGHTS}>
      <List footer="Pick the building whose LEDs are next on the Light Controller.">
        {buildings.map((building, index) =>
          building.lights ? null : (
            <Row
              key={building.id}
              label={buildingName(building)}
              detail={
                building.name.trim()
                  ? VILLAGE_STYLES[building.style].label
                  : undefined
              }
              accessory="chevron"
              onClick={() => {
                const lights = newLights(buildings)
                onSave({
                  buildings: replaceAt(buildings, index, {
                    ...building,
                    lights,
                  }),
                })
                navigate(settingsPath('village', building.id), {
                  replace: true,
                })
              }}
            />
          )
        )}
      </List>
    </DetailScreen>
  )
}
